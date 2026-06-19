package bookstoreproject.inventory;

import bookstoreproject.product.*;


public  class InventoryItem {
    private Product product = new Product();


    public InventoryItem(String name, int quantity, double price) {
        this.product.setProductName(name);
        this.product.setQuantity(quantity);
        this.product.setPrice(price);
    }


    public Product getProduct(){
        return product;
    }


    public static InventoryItem createInventoryItem(InventoryMgnt manager, String name, int quantity, double price) {
        InventoryItem item = new InventoryItem(name, quantity, price);
        manager.addItem(item.getProduct(),item);
        return item;
    }
   
}
