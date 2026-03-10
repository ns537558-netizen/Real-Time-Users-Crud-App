const socket = io();
const API = "/api/users";

const table = document.getElementById("usersTable");

/* ===== Fetch Users Initially ===== */
async function fetchUsers() {
    const res = await fetch(API);
    const data = await res.json();
    renderUsers(data);
}

/* ===== Render Users ===== */
function renderUsers(users) {
    table.innerHTML = "";

    users.forEach(user => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${user.id}</td>
            <td><input value="${user.name}" id="name-${user.id}" /></td>
            <td><input value="${user.email}" id="email-${user.id}" /></td>
            <td>
                <button onclick="updateUser(${user.id})">Update</button>
                <button onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);
    });
}

/* ===== Create ===== */
async function createUser() {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
    });

    document.getElementById("name").value = "";
    document.getElementById("email").value = "";
}

/* ===== Update ===== */
async function updateUser(id) {
    const name = document.getElementById(`name-${id}`).value;
    const email = document.getElementById(`email-${id}`).value;

    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
    });
}

/* ===== Delete ===== */
async function deleteUser(id) {
    await fetch(`${API}/${id}`, {
        method: "DELETE"
    });
}

/* ===== Real-Time Sync ===== */
socket.on("usersUpdated", (users) => {
    renderUsers(users);
});

/* Initial Load */
fetchUsers();