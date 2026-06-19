package bookstoreproject.inventory;

import bookstoreproject.product.Product;
//encapsulates specific product info like its name, quantity, price 
//more so, its manages SPECIFIC parts of the product 

public class InventoryItem {
    private Product product = new Product();

    // constuctor for the "inventoryitem method"
    public InventoryItem(String name, int quantity, double price) {
        // lines sets specific features
        // of the product associated with this InventoryItem
        this.product.setProductName(name);
        this.product.setQuantity(quantity);
        this.product.setPrice(price);
    }

    public Product getProduct() {
        // returns product
        return product;
    }

    // method createInventoryItem
    public static InventoryItem createInventoryItem(InventoryMgnt manager, String name, int quantity, double price) {
        // creates a new InventoryItem object by calling its constructor!
        InventoryItem item = new InventoryItem(name, quantity, price);
        // adds items to manager
        manager.addItem(item.getProduct(), item);
        return item;
    }

}
