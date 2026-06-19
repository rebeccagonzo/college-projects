package bookstoreproject.sales;

import bookstoreproject.inventory.InventoryItem;
import bookstoreproject.inventory.InventoryMgnt;

public class Sales {

    private InventoryMgnt inventory;

    public Sales(InventoryMgnt inventory) {
        this.inventory = inventory;
    }

    public boolean makeSale(InventoryItem item, int quantity) {
        double price = item.getProduct().getPrice();
        boolean isAvailable = inventory.isAvailable(item, quantity);

        try {
            // Attempt to decrement quantity
            inventory.decrementQuantity(item, quantity);

            if (isAvailable) {
                // If the item is available and quantity was successfully decremented
                SalesCounter.updateTotalSales(price * quantity);
                SalesCounter.updateTotalUnits(quantity);
                System.out.println("Sale made!: we sold " + quantity + " of " + item.getProduct().getProductName());
                return true;
            } else {
                // item not available but want to show proof
                System.out.println("Attempted to sell " + quantity + " units of " + item.getProduct().getProductName() + ", but the item is unavailable.");
                //sale wasnt made bc of unavailability
                return false;  
            }
        } catch (IllegalArgumentException e) {
            // Handle the case where decrementing quantity would result in a negative value
            System.err.println("Cannot sell " + quantity + " of " + item.getProduct().getProductName() + "\n" + e.getMessage());
            return false;
        }
    }
}
