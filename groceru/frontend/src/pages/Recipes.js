import React, { useState, useEffect } from 'react';
import {
    sendMealsToBackend,
    fetchSavedRecipesData,
    getIngredientsByTitle,
    fetchIngredients,
} from '/src/api/recipe-API-calls';
import {getitems} from '/src/api/grocery-API-calls';
import RecipeBot from './RecipeBot';
import MissingIngredients from './MissingIngredients';


const Recipes = () => {
    const [firstName, setFirstName] = useState('');
    const [inventoryItems, setInventoryItems] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [savedRecipes, setSavedRecipes] = useState([]);
    const [favoritedRecipes, setFavoritedRecipes] = useState([]);
    const [missingIngredients, setMissingIngredients] = useState([]);
    const [showMissingIngredientsForm, setShowMissingIngredientsForm] = useState(false); // Add state to control form visibility
    const [successMessage, setSuccessMessage] = useState('');
    const BACK_URL = 'http://localhost:5001/';

    // Fetch user's first name
    useEffect(() => {
        const storedFirstName = localStorage.getItem('first_name');
        if (storedFirstName) {
            setFirstName(storedFirstName);
        }
        fetchSavedRecipes();
        fetchFavoritedRecipes();
        fetchInventory();
    }, []);

    // Fetch saved recipes
    const fetchSavedRecipes = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${BACK_URL}recipe_items`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) throw new Error('Failed to fetch saved recipes');
            const data = await response.json();
            setSavedRecipes(data || []);
        } catch (error) {
            console.error('Error fetching saved recipes:', error);
        }
    };

    // Fetch favorited recipes
    const fetchFavoritedRecipes = async () => {
        const token = localStorage.getItem('token');
        try {
            const response = await fetch(`${BACK_URL}recipe_items1`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) throw new Error('Failed to fetch favorited recipes');
            const data = await response.json();
            setFavoritedRecipes(data || []);
        } catch (error) {
            console.error('Error fetching favorited recipes:', error);
        }
    };

    // Fetch inventory items
    const fetchInventory = async () => {
        try {
            const items = await getitems();
            setInventoryItems(items || []);
        } catch (error) {
            console.error('Error fetching inventory items:', error);
        }
    };



    const handleGenerateRecipes = async () => {
        if (!Array.isArray(inventoryItems) || inventoryItems.length === 0) {
            console.error('Inventory items are empty or not an array.');
            return;
        }
        try {
            const backendResponse = await sendMealsToBackend(inventoryItems);
            if (backendResponse.recipes) {
                const formattedRecipes = backendResponse.recipes.map(recipe => ({
                    title: recipe.title,
                    link: recipe.link,
                    dietLabels: recipe.dietLabels?.join(', ') || null,
                    image: recipe.image,
                }));
                setRecipes(formattedRecipes);
            }
        } catch (error) {
            console.error('Error generating recipes:', error);
        }
    };
   

// New function to compare missing ingredients with inventory
const getMissingIngredientsForRecipe = async (recipeTitle) => {
    try {
        // Step 1: Fetch the recipe ingredients using the title
        const recipeIngredients = await fetchIngredients(recipeTitle); // Assuming fetchIngredients returns an array of ingredients
        
        // Step 2: Fetch inventory items from the database (inventory items list)
        const inventoryItems = await getitems();

        // Log the fetched inventory items and recipe ingredients for debugging
        console.log('--- Recipe Ingredients (from API) ---');
        console.log(recipeIngredients);

        console.log('--- Inventory Items (from database) ---');
        console.log(inventoryItems);

        // Step 3: Calculate missing ingredients by comparing the recipe with the inventory
        const missingIngredients = calculateMissingIngredients(recipeIngredients, inventoryItems);

        // Log missing ingredients for debugging
        console.log('--- Missing Ingredients (not in inventory) ---');
        console.log(missingIngredients);

        // Step 4: Return the missing ingredients
        return missingIngredients;
    } catch (error) {
        // Handle any errors that occur during the process
        console.error('Error fetching missing ingredients:', error);
        return []; // Return an empty array if there's an error
    }
};

const calculateMissingIngredients = (recipeIngredients, inventoryItems) => {
    if (!Array.isArray(recipeIngredients) || recipeIngredients.length === 0) {
        console.error("Invalid recipe ingredients:", recipeIngredients);
        return []; // Return an empty array if the recipe ingredients are not valid
    }

    const sanitizedInventoryItems = inventoryItems
        .filter(item => typeof item === 'string') // Ensure inventory items are strings
        .map(item => item.toLowerCase().trim()); // Normalize inventory items to lowercase and trim spaces
    
    const inventorySet = new Set(sanitizedInventoryItems); // Use a Set for fast lookups

    // Return the recipe ingredients that are missing in the inventory
    return recipeIngredients.filter(
        ingredient =>
            typeof ingredient === 'string' && // Ensure ingredient is a string
            !inventorySet.has(ingredient.toLowerCase().trim()) // Check if ingredient is not in the inventory
    );
};
const handleCookNow = async title => {
    try {
        const recipeIngredients = await fetchIngredients(title);
        const missing = await getMissingIngredientsForRecipe(title); // Pass only the recipe title
        setShowMissingIngredientsForm(true);
        setMissingIngredients(missing);

        if (missing.length == 0) {
            alert(`You have all the ingredients for "${title}"! 🎉`);
        }
    } catch (error) {
        alert(`Error fetching ingredients for "${title}": ${error.message}`);
    }
};


const handleAddToGroceryList = (updatedIngredients) => {
    console.log("handleAddToGroceryList called with:", updatedIngredients); // Debugging
    if (updatedIngredients && updatedIngredients.length > 0) {
        setShowMissingIngredientsForm(false); 
        setSuccessMessage('✅ Ingredients successfully added to the grocery list! ✅'); 
    
        setTimeout(() => {
            setSuccessMessage('');
        }, 3000);
    } else {
        setSuccessMessage('⚠️ No ingredients to add to the grocery list. ⚠️');
        setTimeout(() => {
            setSuccessMessage('');
        }, 3000);
    }
};

    const toggleRecipe = async recipe => {
        try {
            if (savedRecipes.some(r => r.title === recipe.title)) {
                await deleteRecipe(recipe.title);
            } else {
                await handleSaveRecipe(recipe);
            }
        } catch (error) {
            console.error('Error toggling recipe:', error);
        }
    };

    const handleSaveRecipe = async recipe => {
        try {
            const response = await fetch(`${BACK_URL}recipe_items`, {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify(recipe),
            });
            if (!response.ok) throw new Error('Failed to save recipe');
            const savedRecipe = await response.json();
            setSavedRecipes(prev => [...prev, savedRecipe]);
        } catch (error) {
            console.error('Error saving recipe:', error);
        }
    };

    const deleteRecipe = async (recipeTitle) => {
        try {
            // Send DELETE request to backend with the recipe title in the body
            const response = await fetch(`${BACK_URL}recipe_items`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`, // Retrieve token from localStorage
                },
                body: JSON.stringify({ title: recipeTitle }), // Send the title in the body as JSON
            });
    
            // Check if the response is successful
            if (!response.ok) throw new Error('Failed to delete recipe');
    
            // Update the UI by filtering out the deleted recipe from the state
            setSavedRecipes((prev) => prev.filter((recipe) => recipe.title !== recipeTitle));
            
        } catch (error) {
            // Log the error if something goes wrong
            console.error('Error deleting recipe:', error);
        }
    };
    
    

    return (
        <div className="recipe-journal-container">
            <div className="recipe-welcome">
                <h1>{firstName}'s Recipe Journal</h1>
            </div>
            <RecipeBot />
            <div className="recipe-journal container">
                <h2>Generate recipes based on current inventory!:</h2>
            </div>
            <button className="generate-recipes-button" onClick={handleGenerateRecipes}>
                Recipe Generator🪄
            </button>
            
            <div className={`recipe-success-message ${successMessage ? 'show' : ''}`} key={successMessage}>
                {successMessage}
            </div>


            {recipes.length > 0 ? (
                <table className="recipes-table">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Diet Labels</th>
                            <th>Image</th>
                            <th>Favorite Recipe</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recipes.map((recipe, index) => (
                            <tr key={index}>
                                <td>
                                    <a href={recipe.link} target="_blank" rel="noopener noreferrer">
                                        {recipe.title}
                                    </a>
                                </td>
                            
                                <td>{recipe.dietLabels || 'N/A'}</td>
                                <td>
                                    {recipe.image ? (
                                        <img
                                            src={recipe.image}
                                            alt={recipe.title}
                                            style={{
                                                width: '100px',
                                                height: '100px',
                                                objectFit: 'cover',
                                                borderRadius: '8px',
                                            }}
                                        />
                                    ) : (
                                        <p>No Image Available</p>
                                    )}
                                </td>
                                <td>
                                    <button
                                        className="heart-button"
                                        onClick={() => toggleRecipe(recipe)}
                                    >
                                        {savedRecipes.some(r => r.title === recipe.title)
                                            ? '❤️'
                                            : '🩷'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p></p>
            )}
            <h2>Saved Recipes 🥘:</h2>
{savedRecipes.length > 0 ? (
    <table className="recipes-table">
        <thead>
            <tr>
                <th>Title</th>
                <th>Delete</th>
            </tr>
        </thead>
        <tbody>
            {savedRecipes.map((recipe, index) => (
                <tr key={index}>
                    <td>
                        <a href={recipe.link} target="_blank" rel="noopener noreferrer">
                            {recipe.title}
                        </a>
                    </td>
                    <td>
                        <button
                            className="delete-button"
                            onClick={() => deleteRecipe(recipe.title)}
                            style={{
                                background: 'transparent',
                                border: 'solid',
                                fontSize: '20px',
                                cursor: 'pointer',
                            }}
                        >
                            🗑️
                        </button>
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
) : (
    <p>No saved recipes yet!</p>
)}

<h2>Favorite Recipes ❤️:</h2>
{favoritedRecipes.length > 0 ? (
    <table className="recipes-table">
        <thead>
            <tr>
                <th>Title</th>
                <th>Cook Now</th>
            </tr>
        </thead>
        <tbody>
            {favoritedRecipes.map((recipe, index) => (
                <tr key={index}>
                    <td>
                        <a href={recipe.link} target="_blank" rel="noopener noreferrer">
                            {recipe.title}
                        </a>
                    </td>
                    <td>
                        <button
                            className="cook-now-button"
                            onClick={() => handleCookNow(recipe.title)}
                        >
                            Cook Now 👩‍🍳
                        </button>
                    </td>
                </tr>
            ))}
        </tbody>
    </table>
) : (
    <p>No favorite recipes yet!</p>
)}
    {showMissingIngredientsForm && (
                    <MissingIngredients
                        missingIngredients={missingIngredients}
                        onSubmit={handleAddToGroceryList}
                    />
    )}
        </div>
    );
};

export default Recipes;
