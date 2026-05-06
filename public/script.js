fetch("http://localhost:5000/projects")
.then(res => res.json())
.then(data => {
    let container = document.getElementById("products-container");

    data.forEach(project => {
        container.innerHTML += `
            <div class="card">
                <img src="images/${project.image}" width="200">
                <h3>${project.name}</h3>
                <p>₹${project.price}</p>
                <button onclick="viewDetails(${project.id})">View</button>
            </div>
        `;
    });
});

function viewDetails(id){
    window.location.href = `product.html?id=${id}`;
}