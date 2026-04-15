let json
let arr = [];


function productView() {
    let html = '';
    for (let i = 0; i < json.length; i++) {
        html += `
         <div class="card product" style="width: 300px;" data-idx="${i}">
                <img class="card-img-top" src="./store/상품사진/${json[i].photo}" alt="${json[i].product_name}">
                <div class="card-body">
                    <p class="card-text fw-bold pb-2">상품명 : ${json[i].product_name}</p>
                    <p class="card-text">브랜드명 : ${json[i].brand}</p>
                    <p class="card-text">가격 : ${json[i].price}</p>
                </div>
            </div>
        `
    }
    $('.products').html(html);
    $('.card').draggable({
        revert: true,
        drag(event, ui) {
            $(ui.helper).css('z-index', 100);
        },
        stop(event, ui) {
            $(ui.helper).css('z-index', 0);
        }
    });
    $('.drop').droppable({
        drop: function (e, ui) {
            const id = Number($(ui.helper).attr('data-idx'));
            // find 배열 메서드
            // find -> 찾는거야 forEach()

            if (arr.find(a => a.id === id)) return alert('이미 장바구니에 담긴 상품입니다.')
            // includes로 arr에 id를 포함하고 있다면, alert에 적힌 말로 반환한다는 뜻
            arr.push({id, count: 1});
            shopping();
            alert('장바구니에 상품을 담았습니다.')
        },
    });

}

// 인자의 개념
// f1();
// function f1(){
//     //지역변수
//     const num = 123;
//     f2([1233]);
// }
//
// function f2(data , type = false){
//     console.log(type);
//     // console.log(num);
// }

function shopping() {
    let shopHtml = ``;
    for (let i = 0; i < arr.length; i++) {
        // 구조분해할당
        let {count, id} = arr[i];
        let {photo, product_name, brand, price} = json[id];

        shopHtml += `
                 <tr>
                     <td><img src="./store/상품사진/${photo}" style="width: 60px;height: 60px"></td>
                     <td class="name">${product_name}</td>
                     <td>${brand}</td>
                     <td>${price}</td>
                     <td><input type="number" class="pricesum" value="${count}" data-id="${i}"></td>
                     <td>${(price.replace(',', '') * count).toLocaleString()}원</td>
                     <td><button class="btn btn-danger btn-delete" data-id="${i}">X</button></td>
                 </tr>
        `
    }
    $('.shopping table tbody').html(shopHtml);


    let number = 0;
    for (let i = 0; i < arr.length; i++) {
        number += json[arr[i].id].price.replace(',', '') * arr[i].count;
    }
    $('.totalCount').text(number.toLocaleString());
}

function input(e) {
    let value = $(e.target).val();
    let target = $(e.target).attr('data-id');
    arr[target].count = value;
    shopping();
}

// function
function deleteBtn() {
    let id = $(this).attr('data-id');
    let check = confirm('정말 삭제하시겠습니까?');
    if (check) {
        arr.splice(id, 1);
        shopping();
    }
}

function purchaseCheck() {
    let name = $('.modalName').val();
    let address = $('.modalAddress').val();
    if (!name || !address) return alert('모든 내용을 입력해주세요.');

    $('#purchaseModal').modal('hide');

    let number = 0;
    // 배열에 대해서 자동으로 반복시켜주는거 each(html element) , forEach(arr element) , map(arr element) map은 특이한 성질을 가지고있음.
    let data = arr.map(({id, count}) => {
        let {product_name, price} = json[id];
        let sum = count * price.replace(',', '');
        number += sum;
        return {product_name, price, count, sum};
    });

    const canvas = $('#receipt')[0];
    const ctx = canvas.getContext('2d');

    canvas.height = data.length * 25 + 50;

    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.fillStyle = 'black';
    ctx.font = '18px arial';
    ctx.textAlign = 'start';
    ctx.textBaseline = 'top';
    ctx.fillText('상품명', 0, 5);
    ctx.fillText('가격', 200, 5);
    ctx.fillText('수량', 320, 5);
    ctx.fillText('합계', 440, 5);
    let y = 25;
    data.map(({product_name, price, count, sum}) => {
        sum = sum.toLocaleString();

        ctx.fillText(product_name, 0, y);
        ctx.fillText(price, 200, y);
        ctx.fillText(count, 320, y);
        ctx.fillText(sum, 440, y);
        y += 25;
    })

    ctx.textBaseline = 'bottom';
    ctx.fillText(`총합계 : ${number.toLocaleString()}`, 0, canvas.height);

    ctx.textAlign = 'end';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`구매일시 : ${new Date().toLocaleString()}`, canvas.width, canvas.height);

    $('#receiptModal').modal('show');


    arr = [];
    shopping();
}

function event() {
    $(document)
        .on('click', '.btn-delete', deleteBtn)
        .on('input', '.pricesum', input)
        .on('click', '.btn-purchase', purchaseCheck)
}


$(async () => {
    json = await $.get('./store/store.json');
    productView();
    event();
})