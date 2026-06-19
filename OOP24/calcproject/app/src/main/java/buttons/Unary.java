package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.GridLayout;
import java.awt.Color; // Import Color class
import java.awt.event.ActionListener;

//manages both the buttons & panels for unary operators!
public class Unary extends JPanel {
    private JButton sqrButton = new JButton("x*x");
    private JButton sqrtButton = new JButton("Sqrt");
    private JButton inverseButton = new JButton("1/x");

    public Unary(ActionListener listener) {
        //panel layout
        setLayout(new GridLayout(3,1));  

        sqrButton.addActionListener(listener);
        sqrtButton.addActionListener(listener);
        inverseButton.addActionListener(listener);

        // light green background color 
        sqrButton.setBackground(new Color(144, 238, 144)); 
        sqrtButton.setBackground(new Color(144, 238, 144)); 
        inverseButton.setBackground(new Color(144, 238, 144)); 

        //adds buttons to the panel 
        add(sqrButton);
        add(sqrtButton);
        add(inverseButton);
    }

    //getter methods utilized in calculatorUI to obtain
    //associated actions with these operators 
    public JButton getSqrButton() {
        return sqrButton;
    }

    public JButton getSqrtButton() {
        return sqrtButton;
    }

    public JButton getInverseButton() {
        return inverseButton;
    }
}
