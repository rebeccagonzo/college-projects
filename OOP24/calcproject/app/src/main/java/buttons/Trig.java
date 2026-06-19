package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.GridLayout;
import java.awt.Color; // Import Color class
import java.awt.event.ActionListener;

//file created in order to maintain both the buttons and panels of the trig
//operations
public class Trig extends JPanel {

    private JButton cosButton = new JButton("Cos");
    private JButton sinButton = new JButton("Sin");
    private JButton tanButton = new JButton("Tan");

    public Trig(ActionListener listener) {
        setLayout(new GridLayout(3,1)); // 1 row, 3 columns for cos, sin, and tan buttons

        cosButton.addActionListener(listener);
        sinButton.addActionListener(listener);
        tanButton.addActionListener(listener);

        //setting background color to a yellow(attractive UI)
        cosButton.setBackground(new Color(10, 186, 181)); 
        sinButton.setBackground(new Color(10, 186, 181));
        tanButton.setBackground(new Color(10, 186, 181)); 

        //adds button the panel 
        add(cosButton);
        add(sinButton);
        add(tanButton);
    }

    //getter methods to utilize in calculatorUI in order to
    //use the  actions associated with trig buttons!
    public JButton getCosButton() {
        return cosButton;
    }

    public JButton getSinButton() {
        return sinButton;
    }

    public JButton getTanButton() {
        return tanButton;
    }
}
