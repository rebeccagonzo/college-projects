import React, { useState } from 'react';
import { categorizeItem, locateItem } from '/src/api/openai-api-calls.js';
import { addGroceryItem } from '/src/api/grocery-API-calls';


const MissingIngredient = ({ missingIngredients, onSubmit }) => {
    const [ingredientsWithQuantities, setIngredientsWithQuantities] = useState(
        missingIngredients.map((ingredient) => ({
            name: ingredient,
            quantity: '',
            category: '', 
            location: '', 
            selected: false, // Track whether the ingredient is selected
        }))
    );

    const handleQuantityChange = (index, value) => {
        const updatedIngredients = [...ingredientsWithQuantities];
        updatedIngredients[index].quantity = value;
        setIngredientsWithQuantities(updatedIngredients);

        console.log("Updated Ingredients with Quantities after change:", updatedIngredients);
    };

    const handleCheckboxChange = (index) => {
        const updatedIngredients = [...ingredientsWithQuantities];
        updatedIngredients[index].selected = !updatedIngredients[index].selected;
        setIngredientsWithQuantities(updatedIngredients);
    };
    
    const handleSubmit = async (e) => {
        
        e.preventDefault();
        
        // Filter selected ingredients
        const selectedIngredients = ingredientsWithQuantities.filter(
            (ingredient) => ingredient.selected
        );
    
    //    // Validate selection
    //     if (selectedIngredients.length === 0) {
    //         setErrorMessage("⚠️ Please select at least one ingredient to add to the grocery list!");
    //         setSuccessMessage('');
    //         return;
    //     }
    
    //     // Validate quantities
    //     const invalidIngredients = selectedIngredients.filter(
    //         (ingredient) => !ingredient.quantity || parseInt(ingredient.quantity) <= 0
    //     );
    
    //     if (invalidIngredients.length > 0) {
    //         setErrorMessage("⚠️ Please provide a valid quantity for all selected ingredients!");
    //         setSuccessMessage('');
    //         return;
    //     }
    
        try {
            // Process each ingredient: categorize, locate, and add to the grocery list
            const addedIngredients = await Promise.all(
                selectedIngredients.map(async (ingredient) => {
                    try {
                        // Get category and location dynamically
                        const category = await categorizeItem(ingredient.name);
                        const location = await locateItem(ingredient.name);
    
                        // Build the item object
                        const itemToAdd = {
                            item_name: ingredient.name,
                            quantity: parseInt(ingredient.quantity),
                            category,
                            location,
                        };
    
                        // Add the item to the grocery list
                        return await addGroceryItem(itemToAdd);
                    } catch (ingredientError) {
                        console.error(`Failed to process ingredient: ${ingredient.name}`, ingredientError);
                        throw new Error(`Error adding ingredient: ${ingredient.name}`);
                    }
                })
            );
    
            // Notify parent component and reset the form
            onSubmit(addedIngredients);
            resetForm();
        } catch (error) {
            console.error("Error adding selected ingredients:", error);
        }
    };
    
    const resetForm = () => {
        setIngredientsWithQuantities(
            missingIngredients.map((ingredient) => ({
                name: ingredient,
                quantity: '',
                category: '',
                location: '',
                selected: false,
            }))
        );
        //setErrorMessage('');
    };
    
    
    return (
        <div className="missing-ingredient-form">
            <h3>Looks like you're missing ingredients!:</h3>
            <p className="subtext">Select the ingredients you need from this recipe and we'll add them to your grocery list.</p> {/* Smaller text */}
            <form onSubmit={handleSubmit}>
                {ingredientsWithQuantities.map((ingredient, index) => (
                    <div key={index} className="ingredient-row">
                        <label>
                            <input
                                type="checkbox"
                                checked={ingredient.selected}
                                onChange={() => handleCheckboxChange(index)}
                            />
                            {ingredient.name}:
                            <input
                                type="number"
                                min="1"
                                value={ingredient.quantity}
                                onChange={(e) => {
                                    console.log(`Quantity change for ${ingredient.name}:`, e.target.value);
                                    handleQuantityChange(index, e.target.value);
                                }}
                                placeholder="Quantity"
                                disabled={!ingredient.selected} // Disable quantity input if not selected
                            />
                        </label>
                    </div>
                ))}
                <button type="submit" className="add-to-grocery-button">
                    Add to Grocery List
                </button>
            </form>
        </div>
    );
};

export default MissingIngredient;
