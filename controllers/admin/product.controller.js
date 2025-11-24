const Product = require('../../models/product.model')
const systemConfig = require("../../config/system")
const filterStatusHelper = require('../../helpers/filterStatus')
const searchHelper = require("../../helpers/search")
const paginationHelper = require("../../helpers/pagination");


// [GET] /admin/products
module.exports.index = async (req, res) => {

    const filterStatus = filterStatusHelper(req.query);

    const find = {
        deleted: false
    }

    //Tìm kiếm
    const objectSearch = searchHelper(req.query);
    if(objectSearch.keyword) {
        find.title = objectSearch.regex
    }

    //Pagination
    const countProducts = await Product.countDocuments(find)
    let objectPagination = paginationHelper(
        {
            currentPage: 1,
            limitItem: 4
        },
        req.query,
        countProducts
    )
    //End Pagination

    //sort
    let sort = {}
    if(req.query.sortKey && req.query.sortValue) {
        sort[req.query.sortKey] = req.query.sortValue
    } else {
        sort.position = "desc";
    }
    //end sort

    //console.log(req.query.status)
    const status = req.query.status
    if(status) {
        find.status = status
    }

    const products = await Product.find(find)
    .sort(sort)
    .limit(objectPagination.limitItem).skip(objectPagination.skip)


    let stts = (objectPagination.currentPage-1)*objectPagination.limitItem // thêm số thứ tự cho từng trang sản phẩm giống trong database
    const newProducts = products.map(item => {
        item.stt = stts
        stts++
        return item
    })

    res.render("admin/pages/products/index.pug", {
        pageTitle: "Trang sản phẩm",
        products: newProducts, //truyển data ra ngoài giao diện
        filterStatus: filterStatus,
        keyword: objectSearch.keyword,
        pagination: objectPagination
    })
}

// [PATH] /admin/products/change-status/:status/:id
module.exports.changeStatus = async (req, res) => {
    const status = req.params.status
    const id = req.params.id
    await Product.updateOne({_id: id}, { status: status})

    req.flash('success', 'Cập nhật trạng thái sản phẩm thành công!');

    // Lấy URL trang trước đó, Thay cho lệnh res.redirect("back") vì không xài được
    const backURL = req.get('referer') || '/admin/products';
    res.redirect(backURL);
    
}

// [PATH] /admin/products/change-status/:status/:id
module.exports.changeMulti = async (req, res) => {
    //console.log(req.body) //Phải cài thư viện body parser
    const type = req.body.type 
    const ids = req.body.ids.split(", ")
    switch (type) {
        case "active":
            await Product.updateMany({ _id: { $in: ids }}, { status: "active"})
            req.flash('success', `Cập nhập trạng thái của ${ids.length} sản phẩm thành công`);
            break;
        case "inactive":
            await Product.updateMany({ _id: { $in: ids }}, { status: "inactive"})
            req.flash('success', `Cập nhập trạng thái của ${ids.length} sản phẩm thành công`);
            break;
        case "deleted-all":
            await Product.updateMany({ _id: { $in: ids }}, { deleted: true, deletedAt: new Date()})
            req.flash('success', `Xóa ${ids.length} sản phẩm thành công`);
            break;
        case "change-position":
            for (const item of ids) {
            let [id, position] = item.split("-");
            position = parseInt(position);
            await Product.updateOne({ _id: id }, { position: position });
            }
            req.flash('success', `Đã đổi vị trí của ${ids.length} sản phẩm thành công`);
            break;
    
        default:
            break;
    }
    


    const backURL = req.get('referer') || '/admin/products';
    res.redirect(backURL);
}


// [DELETE] /admin/products/delete/:id
module.exports.deleteItem = async (req, res) => {
    const id = req.params.id
    // await Product.deleteOne({_id: id}) //Xóa cứng
    await Product.updateOne({_id: id}, { deleted: true, deletedAt: new Date()}) //xóa mềm
    req.flash('success', `Xóa sản phẩm thành công`);

    // Lấy URL trang trước đó, Thay cho lệnh res.redirect("back") vì không xài được
    const backURL = req.get('referer') || '/admin/products';
    res.redirect(backURL);
    
}

// [GET] /admin/products/create
module.exports.create = async (req, res) => {
    res.render("admin/pages/products/create", {
        pageTitle: "Trang thêm mới sản phẩm"
    })
}

// [POST] /admin/products/create
module.exports.createPost = async (req, res) => {
    
    req.body.price = parseInt(req.body.price)
    req.body.discountPercentage = parseInt(req.body.discountPercentage)
    req.body.stock = parseInt(req.body.stock)
    
    if(req.body.position == "") {
        const countProducts = await Product.countDocuments()
        req.body.position = countProducts + 1
    } else {
        req.body.position = parseInt(req.body.position)
    }
    // if(req.file) {
    //     req.body.thumbnail = `/uploads/${req.file.filename}`
    // }
    const product = new Product(req.body)
    await product.save()
    res.redirect(`${systemConfig.prefixAdmin}/products`)
}

// [GET] /admin/products/edit/:id
module.exports.edit = async (req, res) => {
    try {
        const find = {
        deleted: false,
        _id: req.params.id
        }

        const product = await Product.findOne(find)
        res.render("admin/pages/products/edit", {
            pageTitle: "Trang chỉnh sửa sản phẩm",
            product: product
        })
    } catch(error) {
        const backURL = req.get('referer') || '/admin/products';
        res.redirect(backURL);
    }
}

// [PATCH] /admin/products/edit/:id
module.exports.editPatch = async (req, res) => {
    const id = req.params.id

    req.body.price = parseInt(req.body.price)
    req.body.discountPercentage = parseInt(req.body.discountPercentage)
    req.body.stock = parseInt(req.body.stock)
    req.body.position = parseInt(req.body.position)
    
    if(req.file) {
        req.body.thumbnail = `/uploads/${req.file.filename}`
    }
    try {
        await Product.updateOne({_id: id}, req.body)
        req.flash('success', 'Cập nhật sản phẩm thành công!');
    } catch (error) {
        const backURL = req.get('referer') || '/admin/products';
        res.redirect(backURL);
        req.flash('error', 'Cập nhật sản phẩm thất bại!');
    }
    const backURL = req.get('referer') || '/admin/products';
    res.redirect(backURL);
  
}

// [GET] /admin/products/detail/:id
module.exports.detail = async (req, res) => {
    try {
        const find = {
        deleted: false,
        _id: req.params.id
        }

        const product = await Product.findOne(find)
        console.log(product)

        res.render("admin/pages/products/detail", {
            pageTitle: product.title,
            product: product
        })
    } catch(error) {
        const backURL = req.get('referer') || '/admin/products';
        res.redirect(backURL);
    }
}