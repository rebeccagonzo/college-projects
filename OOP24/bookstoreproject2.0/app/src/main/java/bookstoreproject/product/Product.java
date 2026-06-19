package bookstoreproject.product;

//contains defining product attributes
//reps individual products in inventory 
public  class Product {
    private String name;
    private int quantity;
    private double price;

    public String getProductName() {
        return name;
    }

    public void setProductName(String prodName){
        this.name = prodName; 
    }

    public int getQuantity() {
        return quantity;
    }

    public void setQuantity(int quantity) {
        this.quantity = quantity;
    }

    public double getPrice() {
        return(price);
    }

    public void setPrice(double price) {
        this.price = price;
    }

}
