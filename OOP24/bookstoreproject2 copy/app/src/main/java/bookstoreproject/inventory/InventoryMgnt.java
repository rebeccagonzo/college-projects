package bookstoreproject.inventory;

import java.util.HashMap;

import bookstoreproject.product.Product;

public class InventoryMgnt {

    // HashMap to store inventory items
    private HashMap<Product, InventoryItem> inventory;

    // create hashmap; that maps keys of type STRING to values of type PRODUCT
    private HashMap<String, Product> productMap = new HashMap<>();

    // creating method that adds instances of key-value pairs
    // -retrieving the product name and adds an entry to the HashMap
    public HashMap<String, Product> getProductMap() {
        for (InventoryItem item : inventory.values()) {
            productMap.put(item.getProduct().getProductName(), item.getProduct());
        }
        // returns the HashMap containing key-value pairs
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

    // Decrement the quantity of an item by a given amount
    //modify to catch if newQuantity is negative 
    public void decrementQuantity(InventoryItem item, int decrementBy) {
            int currentQuantity = item.getProduct().getQuantity();
            int newQuantity = currentQuantity - decrementBy;
            newQuantity = Math.max(newQuantity, 0);
            
            if (newQuantity < 0) {
                throw new IllegalArgumentException("Error!: Tried to decrement more items then availability");
            }
            item.getProduct().setQuantity(newQuantity);
    }
}
