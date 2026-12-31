const issuesList = document.querySelector('#issuesList');
const container = document.querySelector('.container');
const loggedOutLinks = document.querySelectorAll('.logged-out');
const loggedInLinks = document.querySelectorAll('.logged-in');

const issuesRef = db.ref('issues');

const setupNavbar = (user) => {
    if (user) {
        loggedInLinks.forEach(link => link.style.display = 'block');
        loggedOutLinks.forEach(link => link.style.display = 'none');
    } else {
        loggedInLinks.forEach(link => link.style.display = 'none');
        loggedOutLinks.forEach(link => link.style.display = 'block');
    }
}

const setupIssues = (issues) => {
    console.log(issues);
    if (issues) {
        console.log(issues);
        issuesRef.orderByChild("date").on("value", function(snapshot) {
            issuesList.replaceChildren();
            snapshot.forEach(snap => {
                issuesList.appendChild(renderIssueCard(snap.val(), 'card'));
            });
        })
    } else {
        container.innerHTML = '<h3>Login to use JS Bug Tracker</h3>'
    }
}
// function readIssues() {
//     issuesRef.orderByChild("date").on("value", function(snapshot) {
//         snapshot.forEach(snap => {
//             const issue = snap.val();
            
//             document.getElementById("issuesList").innerHTML += `
//             <div class="card" id="${issue.id}">
//             <div class="card-body">
//             <h6 class="card-title">${issue.desc}</h6>
//             <p>Issue ID: ${issue.id}</p>
//             <p><span class="label label-info">Status: ${issue.status}</span></p>
//             <p><span class="glyphicon glyphicon-time">Priority Level: ${issue.priority}</span></p>
//             <p><span class="glyphicon glyphicon-user">Date created: ${issue.date}</span></p>
//             ` +
//             statusButton(issue)
//                         +
//                         ` 
//                         <button onclick="deleteIssue('${issue.id}')" class="btn btn-danger mx-3">Delete</button>
//                     </div>
//                 </div>
//             `
//         })
//     }
// )}

const filterButtons = document.querySelector('.filterButtons');

filterButtons.addEventListener('click', filterIssues);

function filterIssues(e) {
    document.getElementById('issuesList').innerHTML = "";
    const priorityLevel = e.target.textContent.trim();
    readFilteredIssues(priorityLevel);
}

function readFilteredIssues(filterOption) {
    if (filterOption === "All") renderCurrentData();
    issuesRef.orderByChild('priority').equalTo(filterOption).on("value", function(snapshot) {
        snapshot.forEach(snap => {
            issuesList.appendChild(renderIssueCard(snap.val(), 'card mb-3'));
        })
    }
)}

// Builds an issue card with DOM APIs and textContent, so values read from the
// database are always treated as text and can never inject HTML or script.
function renderIssueCard(issue, cardClass) {
    const el = (tag, className, text) => {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    const line = (spanClass, text) => {
        const p = el('p');
        p.appendChild(el('span', spanClass, text));
        return p;
    };
    const id = String(issue.id);

    const card = el('div', cardClass);
    card.id = id;
    const body = el('div', 'card-body');
    body.appendChild(el('h6', 'card-title', issue.desc));
    body.appendChild(el('p', null, `Issue ID: ${id}`));
    body.appendChild(line('label label-info', `Status: ${issue.status}`));
    body.appendChild(line('glyphicon glyphicon-time', `Priority Level: ${issue.priority}`));
    body.appendChild(line('glyphicon glyphicon-user', `Date created: ${issue.date}`));
    body.appendChild(statusButton(issue));

    const deleteBtn = el('button', 'btn btn-danger mx-3', 'Delete');
    deleteBtn.addEventListener('click', () => deleteIssue(id));
    body.appendChild(deleteBtn);

    card.appendChild(body);
    return card;
}

function statusButton(issue) {
    const id = String(issue.id);
    const isOpen = issue.status === "Open";
    const btn = document.createElement('button');
    btn.className = 'btn btn-warning mx-3';
    btn.textContent = isOpen ? 'Close' : 'Open';
    btn.addEventListener('click', () => isOpen ? setStatusClosed(id) : setStatusOpen(id));
    return btn;
}

function renderCurrentData() {
    document.getElementById('issuesList').innerHTML = "";
    setupIssues();
}

document.getElementById("newIssueForm").addEventListener("submit", e => {
    e.preventDefault()

    const desc = document.getElementById("issueDescInput").value;
    const priority = document.getElementById("priorityLevelInput").value;
    const date = Date();
    const status = "Open";
    const id = generateId();
    
    newIssueForm.reset();
    
    saveIssue(desc, priority, date, status, id);
})

function generateId() {
    const newDate = new Date();

    const date = newDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).replace(/[^0-9]/g, "");
    
    const time = newDate.getTime().toString();

    return date + time;
}

function saveIssue(desc, priority, date, status, id) {    
    issuesRef.child(`${id}`).set({
        desc: desc,
        id: id,
        status: status,
        priority: priority,
        date: date
    });

    renderCurrentData();
}

function setStatusClosed(id) {
    issuesRef.child(id).update({
        "status": "Closed"
    })
    
    renderCurrentData();
}

function setStatusOpen(id) {
    issuesRef.child(id).update({
        "status": "Open"
    })
    
    renderCurrentData();
}

function deleteIssue(id) {
    issuesRef.child(id).remove();
    
    renderCurrentData();
}