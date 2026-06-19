package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.Color;
import java.awt.GridLayout; // Import GridLayout
import java.awt.event.ActionListener;


public class PrimitiveBinary extends JPanel {
    private JButton addButton = new JButton("+");
    private JButton subButton = new JButton("-");
    private JButton multButton = new JButton("*");
    private JButton divButton = new JButton("/");
    private JButton equalButton = new JButton("=");

    public PrimitiveBinary(ActionListener listener) {
        // Set the layout manager to GridLayout with 5 rows and 1 column
        setLayout(new GridLayout(5, 1));

        //utilizing 
        addButton.addActionListener(listener);
        subButton.addActionListener(listener);
        multButton.addActionListener(listener);
        divButton.addActionListener(listener);
        equalButton.addActionListener(listener);

        //windows ~ setting background color to cyan 
        addButton.setBackground(Color.CYAN);
        subButton.setBackground(Color.CYAN);
        multButton.setBackground(Color.CYAN);
        divButton.setBackground(Color.CYAN);
        equalButton.setBackground(Color.CYAN);

        //adding buttons to the panel
        add(addButton);
        add(subButton);
        add(multButton);
        add(divButton);
        add(equalButton);
    }

    //getter methods utilized in the calculatorUI 
    //in order to obtain the actions associated with primitive buttons 
    public JButton getAddButton() { return addButton; }
    public JButton getSubButton() { return subButton; }
    public JButton getMultButton() { return multButton; }
    public JButton getDivButton() { return divButton; }
    public JButton getEqualButton() { return equalButton; }
}
