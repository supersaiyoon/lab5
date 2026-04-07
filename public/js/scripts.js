// Event Listeners
// Make every author name a link that displays their info
let authorLinks = document.querySelectorAll("a");
for (let authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

function formatDate(dateString) {
    if (!dateString) {
        return "N/A";
    }
    else {
        let date = new Date(dateString);
        let formattedDate = date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric"
        });
        return formattedDate;
    }
}

async function getAuthorInfo () {
    const myModal = new bootstrap.Modal(document.getElementById("authorModal"));
    myModal.show();

    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `
        <h2>${data[0].firstName} ${data[0].lastName}</h2>
        <img src="${data[0].portrait}" alt="${data[0].firstName} ${data[0].lastName}" class="author-portrait">
        <p class="author-detail"><strong>Biography:</strong> ${data[0].biography}</p>
        <p class="author-detail"><strong>Country:</strong> ${data[0].country}</p>
        <p class="author-detail"><strong>Date of Birth:</strong> ${formatDate(data[0].dob)}</p>
        <p class="author-detail"><strong>Date of Death:</strong> ${formatDate(data[0].dod)}</p>
        <p class="author-detail"><strong>Profession:</strong> ${data[0].profession}</p>
        <p class="author-detail"><strong>Sex:</strong> ${data[0].sex}</p>
    `;
}