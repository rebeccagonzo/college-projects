import React from 'react';

const Landing = () => {    
    return (
        <div className="landing-container">
            <div className="landing-header"></div>
            <div className="landing-photo"><img src="/images/landingpage-produce.jpg"></img></div>
            <div className="landing-tagline"><h1>Your All-In-One Grocery Inventory System</h1></div>
            <div className="landing-features">
                <div className="landing-card">
                    <img src="/images/landing-clipboard.png"></img>
                    <p>Track your grocery inventory</p>
                </div>
                <div className="landing-card">
                    <img src="/images/landing-basket.png" className="basket"></img>
                    <p>Create interactive shopping lists</p>
                </div>
                <div className="landing-card">
                    <img src="/images/landing-cooking.png"></img>
                    <p>Generate recipes based on in-stock ingredients</p>
                </div>
            </div>
            <div className="landing-info-container">
                <div className="about-conatiner">
                    <div className="about-box">
                        <div className="about-text">
                            <h1>About</h1>
                           < p>
        Groceru is your ultimate grocery inventory and recipe companion! Designed to make grocery management seamless and enjoyable, Groceru helps you keep track of your pantry, fridge, and freezer items with ease. You can add, update, and organize groceries into categories for quick access. With the Recipe Generator, simply input your available ingredients to get delicious recipes tailored to what you already have at home, reducing food waste. Additionally, the Recipe Bot lets you discover recipes based on your taste preferences, ensuring every meal feels personalized and satisfying.
    </p>
                        </div >
            
                    </div>
                    <div className="about-photo">
                        <img src="/images/about-photo.jpg"></img>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Landing;

