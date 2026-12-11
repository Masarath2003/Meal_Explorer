const searchForm = document.getElementById('searchForm');
const mealName = document.getElementById('mealName');
const mealCount = document.getElementById('mealCount');
const results = document.getElementById('results');
const statusText = document.getElementById('status');
const showAll = document.getElementById('showAll');
let allMeals = [];
let searchNumber = 0;

// Display the requested number of meals using Bootstrap cards.
function displayMeals(count) {
    results.innerHTML = '';
    const selectedMeals = allMeals.slice(0, count);

    for (const meal of selectedMeals) {
        const column = document.createElement('div');
        column.className = 'col-12 col-md-6 col-lg-4';
        column.innerHTML = `
            <article class="card meal-card h-100">
                <img class="card-img-top" loading="lazy" alt="">
                <div class="card-body p-4">
                    <p class="meal-id mb-2"></p>
                    <h3 class="card-title h5 fw-bold"></h3>
                    <p class="meal-name text-secondary small"></p>
                    <p class="meal-category text-secondary small"></p>
                    <details open>
                        <summary>Cooking instructions</summary>
                        <p class="instructions mt-2 mb-0"></p>
                    </details>
                </div>
            </article>`;
        const picture = column.querySelector('img');
        picture.src = meal.strMealThumb;
        picture.alt = meal.strMeal;
        column.querySelector('.meal-id').textContent = 'Meal ID: ' + meal.idMeal;
        column.querySelector('.card-title').textContent = meal.strMeal;
        column.querySelector('.meal-name').textContent = 'Meal name: ' + meal.strMeal;
        column.querySelector('.meal-category').textContent = (meal.strCategory || 'Recipe') + ' • ' + (meal.strArea || 'Cuisine');
        column.querySelector('.instructions').textContent = meal.strInstructions || 'No instructions available.';
        results.appendChild(column);
    }
    statusText.textContent = `Showing ${selectedMeals.length} of ${allMeals.length} meals.`;
    showAll.hidden = selectedMeals.length >= allMeals.length;
}

// Get meals from the required MealDB API.
searchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const currentSearch = ++searchNumber;
    const name = mealName.value.trim();
    const count = Number(mealCount.value);
    results.innerHTML = '';
    allMeals = [];
    showAll.hidden = true;
    if (name === '' || !Number.isInteger(count) || count < 1) {
        statusText.textContent = 'Enter a meal name and a positive whole number.';
        return;
    }
    statusText.textContent = 'Searching for meals...';
    document.getElementById('mealSection').scrollIntoView({ block: 'start' });
    try {
        const url = 'https://www.themealdb.com/api/json/v1/1/search.php?s=' + encodeURIComponent(name);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Request failed');
        const data = await response.json();
        // Ignore an older response if a newer search has already started.
        if (currentSearch !== searchNumber) return;
        allMeals = data.meals || [];
        if (allMeals.length === 0) {
            statusText.textContent = 'No meals found. Try a different name.';
            return;
        }
        displayMeals(count);
    } catch (error) {
        if (currentSearch !== searchNumber) return;
        statusText.textContent = 'Could not load meals. Check your internet and try again.';
    }
});

// Show all meals from the last search, without duplicates or a new API call.
showAll.addEventListener('click', () => {
    displayMeals(allMeals.length);
});
