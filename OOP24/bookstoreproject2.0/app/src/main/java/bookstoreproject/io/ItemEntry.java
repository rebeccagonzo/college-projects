package bookstoreproject.io;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Scanner;

public class ItemEntry {
    private String product;
    private int quantity;
    private double price;

    public ItemEntry(String product, int quantity, double price) {
        this.product = product;
        this.quantity = quantity;
        this.price = price;
    }

    public static ArrayList<ItemEntry> readEntriesFromFile(String filename) {
        ArrayList<ItemEntry> entries = new ArrayList<>();
        int lineNumber = 0;

        try (Scanner scanner = new Scanner(new File(filename))) {
            while (scanner.hasNextLine()) {
                String line = scanner.nextLine();
                lineNumber++;
                String[] parts = line.split(",");

                if (parts.length != 3) { // Check if the line has exactly 3 parts
                    throw new IllegalArgumentException("Invalid line format on line " + lineNumber + ": " + line);
                }

                String product = parts[0].trim();
                if (product.startsWith("\"") && product.endsWith("\"")) {
                    product = product.substring(1, product.length() - 1);
                }

                int quantity = Integer.parseInt(parts[1].trim());
                double price = Double.parseDouble(parts[2].trim());
                entries.add(new ItemEntry(product, quantity, price));

                try {
                    quantity = Integer.parseInt(parts[1].trim());
                    price = Double.parseDouble(parts[2].trim());
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException(
                            "Number format error on line " + lineNumber + ": " + e.getMessage());
                }

            }
        } catch (IOException e) {
            System.err.println("Error reading from the file: " + e.getMessage());
        }
        return entries;
    }

    public String getProduct() {
        return product;
    }

    public int getQuantity() {
        return quantity;
    }

    public double getPrice() {
        return price;
    }
}
