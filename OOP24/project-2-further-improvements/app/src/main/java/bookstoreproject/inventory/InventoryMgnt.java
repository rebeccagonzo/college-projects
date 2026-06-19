package bookstoreproject.inventory;

import java.util.HashMap;
import bookstoreproject.product.*;

public class InventoryMgnt {

    // HashMap to store inventory items
    private HashMap<Product, InventoryItem> inventory;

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
    public void decrementQuantity(InventoryItem item, int decrementBy) {
        // Get the current quantity, set the new quantity and check if 
        int currentQuantity = item.getProduct().getQuantity();
        int newQuantity = currentQuantity - decrementBy;
        newQuantity = Math.max(newQuantity, 0);

        // Update the quantity
        item.getProduct().setQuantity(newQuantity);
    }
}

