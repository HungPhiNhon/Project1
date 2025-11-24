//Button status
    const buttonStatus = document.querySelectorAll("[button-status]")
    if(buttonStatus.length > 0) {
        let url = new URL(window.location.href)
        buttonStatus.forEach(button => {
            button.addEventListener("click", () => {
                const status = button.getAttribute("button-status")
                //onsole.log(status)
                if(status) {
                    url.searchParams.set("status", status)
                } else {
                    url.searchParams.delete("status")
                }
                console.log(url.href)
                window.location.href = url.href // câu lệnh giúp chuyển hướng sang url khác
            })
        })
    }

//End Button status
//Search form
    const formSearch = document.querySelector("#form-search");
    if (formSearch) {
        let url = new URL(window.location.href)
        formSearch.addEventListener("submit", (e) => {
            e.preventDefault();
            const keyword = e.target.elements.keyword.value
            //console.log(e.target.elements.keyword.value);
            if(keyword) {
                url.searchParams.set("keyword", keyword)
            } else {
                url.searchParams.delete("keyword")
            }
        window.location.href = url.href
    });
}
//End Search form


//pagination
    const buttonPagination = document.querySelectorAll("[button-pagination]")
    if(buttonPagination.length>0) {
        buttonPagination.forEach(button => {
        let url = new URL(window.location.href)
        button.addEventListener("click", () => {
            const page = button.getAttribute("button-pagination")
            if(page) {
                url.searchParams.set("page", page)
            } else {
                url.searchParams.delete("page")
            }
            window.location.href = url.href
        })
        
        })
    
    }

//End Pagination

// form change multi
const formChangeMulti = document.querySelector("[form-change-multi]")
if (formChangeMulti) {
    formChangeMulti.addEventListener("submit", (e) => {
        e.preventDefault()
        const checkboxMulti = document.querySelector("[checkbox-multi]")
        const inputsChecked = checkboxMulti.querySelectorAll("input[name='id']:checked")

        const typeChange = e.target.elements.type.value 

        if(typeChange=="deleted-all") {
            const isConfirm = confirm("Bạn có xác nhận xóa không ?")
            if(!isConfirm) {
                return;
            }
        }

        if(inputsChecked.length > 0) {
            let ids = []
            const inputIds = formChangeMulti.querySelector("input[name='ids']")
            inputsChecked.forEach(input => {
                const id = input.value
                // Xử lý phần thay đổi vị trí
                if(typeChange == "change-position") {
                    const position = input.closest("tr").querySelector("input[name='position'").value
                    ids.push(`${id}-${position}`)
                } else {
                    ids.push(id)
                }
            })
            inputIds.value = ids.join(", ")
            formChangeMulti.submit()
        } else {
            alert("Vui lòng chọn it nhất 1 bản ghi")
        }
    })
}
// End form change multi

//show-alert
const showAlert = document.querySelector("[show-alert]")
if(showAlert) {
    const time = parseInt(showAlert.getAttribute("data-time"))
    const closeAlert = showAlert.querySelector("[close-alert]")
    setTimeout(() => {
        showAlert.classList.add("alert-hidden")
    }, time)

    closeAlert.addEventListener("click", () => {
        showAlert.classList.add("alert-hidden")
    })
}
//end show-alert

//upload image
const uploadImage = document.querySelector("[upload-image]")
if(uploadImage) {
    const uploadImageInput = document.querySelector("[upload-image-input]")
    const uploadImagePreview = document.querySelector("[upload-image-preview]")
    uploadImageInput.addEventListener("change", (e) => {
        const file = e.target.files[0]
        if(file) {
            uploadImagePreview.src = URL.createObjectURL(file)
        }
    })
}

//end upload image

// sort
const sort = document.querySelector("[sort]")
if(sort) {
    const sortSelect = document.querySelector("[sort-select]")
    const sortClear = document.querySelector("[sort-clear]")
    let url = new URL(window.location.href)
    sortSelect.addEventListener("change", (e) => {
        const value = e.target.value.split("-")
        const [sortKey, sortValue] = value

        url.searchParams.set("sortKey", sortKey)
        url.searchParams.set("sortValue", sortValue)
        window.location.href = url.href

    })
    sortClear.addEventListener("click", () => {
        url.searchParams.delete("sortKey")
        url.searchParams.delete("sortValue")
        window.location.href = url.href
    })

    //Thêm selected cho option
    const sortKey = url.searchParams.get("sortKey")
    const sortValue = url.searchParams.get("sortValue")
    const sortString = `${sortKey}-${sortValue}`
    const optionSelected = sortSelect.querySelector(`option[value='${sortString}']`)
    optionSelected.selected = true
}

// end sort
