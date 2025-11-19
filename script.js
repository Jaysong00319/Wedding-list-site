// --- CONFIGURATION ---
const googleSheetURL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTWGJqAU3qQnfRL8Ujk6qAPfucVsS1wDaveqPg5KId3G1Ih4ObiIWXBsStz9ktW2h6OaySKLXUTqxDv/pub?output=csv'; // Make sure this is your correct URL!


// --- HTML ELEMENT CONNECTIONS ---
const searchInput = document.getElementById('searchInput');
const guestListContainer = document.getElementById('guestList');
let guestList = []; 


// --- DATA FETCHING (No changes needed) ---
async function fetchGuestData() {
    try {
        const response = await fetch(googleSheetURL);
        if (!response.ok) { throw new Error('Could not fetch guest list.'); }
        const csvText = await response.text();
        guestList = parseCSV(csvText);
    } catch (error) {
        console.error("Error fetching or parsing guest data:", error);
        guestListContainer.innerHTML = '<li>Sorry, the guest list could not be loaded.</li>';
    }
}

function parseCSV(text) {
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    const headers = lines[0].split(',').map(h => h.trim());
    const nameIndex = headers.indexOf('Name');
    const tableIndex = headers.indexOf('Table');
    const roleIndex = headers.indexOf('Role');

    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length > 1 && values[nameIndex].trim() !== '') {
            const entry = {
                name: values[nameIndex].trim(),
                table: values[tableIndex] ? parseInt(values[tableIndex].trim(), 10) : null,
                role: values[roleIndex] ? values[roleIndex].trim() : null
            };
            data.push(entry);
        }
    }
    return data;
}


// ** NEW displayResults (plural) function that can handle a LIST of people **
function displayResults(people) {
    guestListContainer.innerHTML = ''; // Clear previous results

    // Loop through every person in the list we found
    people.forEach(person => {
        const listItem = document.createElement('li');

        // The same logic as before, but now inside a loop
        if (person.role) {
            listItem.textContent = `${person.name} — ${person.role}`;
        } else {
            listItem.textContent = `${person.name} — Table ${person.table}`;
        }
        
        guestListContainer.appendChild(listItem);
    });
}


// ** THE FIXED EVENT LISTENER using .filter() **
searchInput.addEventListener('input', () => {
    if (!guestList.length) return;
    const query = searchInput.value.toLowerCase().trim();

    if (query.length === 0) {
        guestListContainer.innerHTML = '';
        return;
    }

    // Use .filter() to get a LIST of ALL matching people
    const foundPeople = guestList.filter(person => person.name.toLowerCase().includes(query));

    // If our list of found people has at least one person in it...
    if (foundPeople.length > 0) {
        // Display the entire list of results
        displayResults(foundPeople);
    } else {
        // Otherwise, clear the list
        guestListContainer.innerHTML = '';
    }
});


// --- INITIALIZATION ---
fetchGuestData();