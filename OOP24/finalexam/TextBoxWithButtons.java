import javax.swing.*;
import java.awt.*;
import java.awt.event.*;

public class TextBoxWithButtons {

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new TextBoxWithButtons().createTheStuff());
    }

    public void createTheStuff() {
        JFrame frame = new JFrame("Text Area and Buttons");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new BorderLayout());

        // panel for the buttons
        JPanel buttonPanel = new JPanel(new FlowLayout());
        // paint me
        JButton paintMeButton = new JButton("Paint Me");
        paintMeButton.setPreferredSize(new Dimension(170, 100));

        // paint you
        JButton paintYouButton = new JButton("Paint You");
        paintYouButton.setPreferredSize(new Dimension(170, 100));

        // buttons added to panel
        buttonPanel.add(paintMeButton);
        buttonPanel.add(paintYouButton);

        // button to frame
        frame.add(buttonPanel, BorderLayout.CENTER);

        // frame size , adjusted to button size
        frame.setSize(350, 150);
        frame.setVisible(true);
    }
}
