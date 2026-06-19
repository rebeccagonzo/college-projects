package bookstoreproject.inventory;

import java.util.HashMap;

import bookstoreproject.product.Product;

public class InventoryMgnt {

    // HashMap to manage inventory items based on InventoryItem
    private HashMap<Product, InventoryItem> inventory;

    //both serve different purposes for retrivel
    // create hashmap; that maps keys of type STRING to values of object PRODUCT
    //maps to Product; can get product information based on names. efficient! 
    private HashMap<String, Product> productMap = new HashMap<>();

    //both hashmaps work in unison to manage AND retrieve items 

    // public to access outside of class
    // creating method that maps their name to respective product object
    // -retrieving the product name and adds an entry to the productMap
    public HashMap<String, Product> getProductMap() {
        //adds item to productMap
        //key is name of product, value is the item.getProduct  
        for (InventoryItem item : inventory.values()) {
            productMap.put(item.getProduct().getProductName(), item.getProduct());
        }
        // returns the HashMap 
        //productMap serves as a lookup table for items 
        return productMap;
    }

    public InventoryMgnt() {
        this.inventory = new HashMap<>();
    }

    // Add an item to the inventory
    public void addItem(Product product, InventoryItem item) {
        this.inventory.put(product, item);
    }

    // Retrieve an item from the inventory based on its product
    public InventoryItem getItem(Product product) {
        return this.inventory.get(product);
    }

    // Check if an item exists in the inventory based on its product
    public boolean containsItem(Product product) {
        return this.inventory.containsKey(product);
    }

    // Remove an item from the inventory based on its product
    public void removeItem(Product product) {
        this.inventory.remove(product);
    }

    // Check if the requested quantity of an item is available
    public boolean isAvailable(InventoryItem item, int requiredQuantity) {
        return item.getProduct().getQuantity() >= requiredQuantity;
    }

    //Decrement the quantity of an item by a given amount
    //thows exceptionif an attempt is made to decrement 
    //the quantity by a value greater than the current quantity.
    public void decrementQuantity(InventoryItem item, int decrementBy) throws IllegalArgumentException {
        int currentQuantity = item.getProduct().getQuantity();
        int newQuantity = currentQuantity - decrementBy;
        if (newQuantity < 0) {
            throw new IllegalArgumentException("Error!: Cannot decrement more than what's in stock.\nNew quantity cannot be negative!");
        }
        item.getProduct().setQuantity(newQuantity);
    }

    // creating a new public method to conduct a searh for desired item
    public InventoryItem searchItem(String productName) throws ProductNotFoundException {
        for (InventoryItem item : inventory.values()) {
            if (item.getProduct().getProductName().equalsIgnoreCase(productName)) {
                return item;
            }
        }
        throw new ProductNotFoundException("Item " + productName + " not found in the inventory!");
    }
}
