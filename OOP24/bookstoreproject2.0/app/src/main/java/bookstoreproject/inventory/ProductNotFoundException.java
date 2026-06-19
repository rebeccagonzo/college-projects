package bookstoreproject.inventory;

//new exception for search method 
//if the product is not found, an instance of ProductNotFoundException
//can be thrown to indicate this situation.
public class ProductNotFoundException extends Exception {
    // This message describes the reason the excpetion occured
    public ProductNotFoundException(String message) {
        // calls super class constructor
        super(message);
    }
}