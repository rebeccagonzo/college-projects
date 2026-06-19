package buttons;

import javax.swing.JButton;
import javax.swing.JPanel;
import java.awt.GridLayout;
import java.awt.Color; // Import Color class
import java.awt.event.ActionListener;

//manages both panels & buttons of the triginverse operators only 
public class TrigInverse extends JPanel {

    private JButton arcSinButton = new JButton("ArcSin"); 
    private JButton arcCosButton = new JButton("ArcCos"); 
    private JButton arcTanButton = new JButton("ArcTan"); 

    public TrigInverse(ActionListener listener) {
        //vertical layout 
        setLayout(new GridLayout(3,1));  

        //action listeners for these buttons
        arcSinButton.addActionListener(listener);
        arcCosButton.addActionListener(listener);
        arcTanButton.addActionListener(listener);

        //bright orange color ~ windows
        arcSinButton.setBackground(new Color(255, 165, 0)); 
        arcCosButton.setBackground(new Color(255, 165, 0)); 
        arcTanButton.setBackground(new Color(255, 165, 0)); 

        //used to add buttons to panels 
        add(arcSinButton);
        add(arcCosButton);
        add(arcTanButton);
    }

    //getter methods utilized in calculatorUI in
    //order to obtain the actions associated with triginv buttons 
    public JButton getArcSinButton() {
        return arcSinButton;
    }

    public JButton getArcCosButton() {
        return arcCosButton;
    }

    public JButton getArcTanButton() {
        return arcTanButton;
    }
}
