package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.Color;
import java.awt.FlowLayout;
import java.awt.event.ActionListener;

//manages both the clear button & panel
public class ClearButtons extends JPanel {

    //creating the clear button for new operations 
    private JButton clearButton = new JButton("Clear"); 

    public ClearButtons(ActionListener listener) {
        //vertical layout
        setLayout(new FlowLayout());

        //adding the actionlistener to the clear B
        clearButton.addActionListener(listener);

        //magenta background, prompted for different color 
        clearButton.setBackground(new Color(255, 0, 255));
        clearButton.setOpaque(true);
        //used to remove border if desired
        clearButton.setBorderPainted(false); 

        //here, adding button it's own respective panel on the calculator
        add(clearButton);
    }

    //getter method utilized by the calculatorUI in
    //order to obtain the the clear button action (erase)
    public JButton getClearButton() {
        return clearButton;
    }
}
