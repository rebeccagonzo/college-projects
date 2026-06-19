package bookstoreproject.sales;

import bookstoreproject.inventory.*;

public class Sales {

    private InventoryMgnt inventory;

    public Sales(InventoryMgnt inventory) {
        this.inventory = inventory;
    }
    //adapte makeSale to handle the exception thrown in decrementQuantity 
    public boolean makeSale(InventoryItem item, int quantity) {
        double price = item.getProduct().getPrice();
        boolean isAvailable = inventory.isAvailable(item, quantity);

        try {
            inventory.decrementQuantity(item, quantity);

            if (isAvailable) {
            // Update Sales Counter (assuming it's a static class)
            SalesCounter.updateTotalSales(price * quantity);
            SalesCounter.updateTotalUnits(quantity);
            return true;
            } else {
                System.out.println("Not enough items in inventory, cannot make sale of " + item.getProduct().getProductName());
                return false;
            }
        } catch (IllegalArgumentException e){
        System.err.println("Cannot sell" + quantity + " of " + item.getProduct().getProductName() + "\n" + e.getMessage());
        return false;
        }
        
    }
}
