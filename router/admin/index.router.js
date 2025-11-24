const dashboardRouter = require("./dashboard.router.js")
const productRouter = require("./product.router.js")
const Path_Admin = require("../../config/system.js")
const productCategoryRouter = require("./product-category.router.js")

module.exports = (app) => {
    const PATH_ADMIN = Path_Admin.prefixAdmin;
    app.use(PATH_ADMIN + "/dashboard", dashboardRouter)

    app.use(PATH_ADMIN + "/products", productRouter)
    app.use(PATH_ADMIN + "/products-category", productCategoryRouter)

}