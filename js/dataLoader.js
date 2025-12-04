function loadFiberJSONData(filename){
    let data;
    $.ajax({
        async: false,
        type: 'get',
        dataType: 'json',
        url: 'data/json/'+filename,
        success: function (d) {
            data = d.fiber;
        },
        error:function (){
            alert('Data loading failed...')
        }
    });
    return data;
}
