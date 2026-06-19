package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.Color;
import java.awt.FlowLayout;
import java.awt.Dimension;
import java.awt.event.ActionListener;

//manages the panel & buttons for the NUMBERS
public class NumButtons extends JPanel {
    private JButton[] numberButtons = new JButton[10]; 

    public NumButtons(ActionListener listener) {

        //layout chosen for the numbers 
        setLayout(new FlowLayout()); 

        //creation of the number buttons & implements action listeners 
        for (int i = 0; i < 10; i++) {
            numberButtons[i] = new JButton(String.valueOf(i));
            numberButtons[i].addActionListener(listener);

            //color of buttons set to bright pink 
            numberButtons[i].setBackground(new Color(255, 105, 180));
            numberButtons[i].setOpaque(true);
            numberButtons[i].setBorderPainted(false);

            //customizing the 0 to the prompted size 
            if (i == 0) {
                numberButtons[i].setPreferredSize(new Dimension(120, numberButtons[i].getPreferredSize().height));
            }

            //adding the various #'s to the panel 
            add(numberButtons[i]);
        }
    }

    //only getter method necessary being utilized by calculatorUI 
    //to obtain the associated values of the numbers (so buttons can perform operations on them)
    public JButton[] getNumberButtons() {
        return numberButtons;
    }
}
