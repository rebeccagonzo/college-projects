package calculator;

import java.awt.FlowLayout;
import java.awt.event.ActionEvent;
import java.awt.event.ActionListener;

import static javax.swing.WindowConstants.*;
import javax.swing.JButton;
import javax.swing.JFrame;
import javax.swing.JPanel;
import javax.swing.JTextArea;
import buttons.PrimitiveBinary;
import buttons.Trig;
import buttons.Unary;
import drawing.DrawingComponent;
import buttons.TrigInverse;
import buttons.NumButtons;
import buttons.ClearButtons;
/**
 * CalculatorUI class that creates and adds buttons, event handling for the buttons, and calls calculator
 * methods and functions for logic when necessary
 * @author Soria, Steckler, Tesic, Metsis
 */

public class CalculatorUI implements ActionListener {
	public final JFrame frame;
	public final JPanel panel;
	public final JTextArea text;
	public final Calculator calc;
	//created panels utilized later in lines 47-53 
	private PrimitiveBinary binaryPanel;
	private Trig trigPanel;
	private Unary unaryPanel;
	private TrigInverse trigInversePanel;
	public NumButtons numPanel;
	private ClearButtons clearButton;
	/**
	 * The main top level GUI of the calculator and it's frame, button, and text area for # display
	 */
	public CalculatorUI(Calculator calculator) {
		frame = new JFrame("Graphing Calculator");
		frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
		frame.setResizable(true);
		panel = new JPanel(new FlowLayout());
		text = new JTextArea(2, 25);
		DrawingComponent drawingComponent = new DrawingComponent();
		//passing 'this' each respective newly created panels
		//in order to obtain actionlistener associated w/those operators 
		binaryPanel = new PrimitiveBinary(this);
		trigPanel = new Trig(this);
		unaryPanel = new Unary(this);
		trigInversePanel = new TrigInverse(this);
		numPanel = new NumButtons(this);
		clearButton = new ClearButtons(this);

		//adding panels to display of calculator 
		//display is then like a normal calc
		panel.add(binaryPanel); 
		panel.add(trigPanel);
		panel.add(unaryPanel);
		panel.add(trigInversePanel);
		panel.add(numPanel);
		
		panel.add(text);
		//adding clear button 
		panel.add(clearButton);
		drawingComponent.createDrawingUI(frame);
		frame.pack();
		frame.revalidate(); // Tells the layout manager to reset based on the new component arrangement.
		// Assign the calculator engine we are using.
		calc = calculator;
	}

	/**
	 * Initializes and sets the frame size, buttons, panels. The main runner method of the UI class.
	 */
	//refactored init so the panel.add is not in a sequential order
	public void init() {
		frame.setSize(1200, 1000);
		frame.setDefaultCloseOperation(EXIT_ON_CLOSE);
		frame.add(panel);

		

		frame.setVisible(true);
	}

	/**
	 * Event handling implementation for Calculator button pressing
	 * @param e
	 */
	@Override
	public void actionPerformed(ActionEvent e) {
		final Object source = e.getSource();
		
		if (source instanceof JButton) {
			
			for (JButton button : numPanel.getNumberButtons()) {
				if (source == button) {
					text.replaceSelection(button.getText()); // Use getText to insert the button's label
					return;
				}
			}
		}

		//getter methods seen in the various button/panel files are now seen 
		//utilized so that the action of each operator is actually performed 

		//addbutton will obviously "add" the values within the display & so on and so forth...
		if (source == binaryPanel.getAddButton()) {
			writer(calc.twoOpCaller(Calculator.twoOperator.add, reader()));
		}
		if (source == binaryPanel.getSubButton()) {
			writer(calc.twoOpCaller(Calculator.twoOperator.subtract, reader()));
		}
		if (source ==binaryPanel.getMultButton()) {
			writer(calc.twoOpCaller(Calculator.twoOperator.multiply,
					reader()));
		}
		if (source == binaryPanel.getDivButton()) {
			writer(calc.twoOpCaller(Calculator.twoOperator.divide, reader()));
		}
		//unary getter methods utilized 
		if (source == unaryPanel.getSqrButton()) {
			writer(calc.calcScience(Calculator.singleOperator.square,
					reader()));
		}
		if (source == unaryPanel.getSqrtButton()) {
			writer(calc.calcScience(Calculator.singleOperator.squareRoot,
					reader()));
		}
		if (source == unaryPanel.getInverseButton()) {
			writer(calc.calcScience(
					Calculator.singleOperator.oneDevidedBy, reader()));
		}
		//trig getter methods utilized 
		if (source == trigPanel.getCosButton()) {
			writer(calc.calcScience(Calculator.singleOperator.cos,
					reader()));
		}
		if (source == trigPanel.getSinButton()) {
			writer(calc.calcScience(Calculator.singleOperator.sin,
					reader()));
		}
		if (source == trigPanel.getTanButton()) {
			writer(calc.calcScience(Calculator.singleOperator.tan,
					reader()));
		}
		//utilizing the final primitivebinary getter method for equals 
		if (source == binaryPanel.getEqualButton()) {
			writer(calc.calculateEqual(reader()));
		
		}
		//utilzing the singular clearbutton getter method
		if (source == clearButton.getClearButton()) {
			writer(calc.reset());
		}
		//triginverse getter methods utilized 
		if (source == trigInversePanel.getArcSinButton()) {
			writer(calc.calcScience(Calculator.singleOperator.arcSin, reader()));
		}
		if (source == trigInversePanel.getArcCosButton()) {
			writer(calc.calcScience(Calculator.singleOperator.arcCos, reader()));
		}
		if (source == trigInversePanel.getArcTanButton()) {
			writer(calc.calcScience(Calculator.singleOperator.arcTan, reader()));
		}
	
		// for easy continued calculations/copy
		text.selectAll();
	}

	public String getButtonLabel(int index) {
		if (index >= 0 && index < numPanel.getNumberButtons().length) {
			return numPanel.getNumberButtons()[index].getText();
		}
		throw new IllegalArgumentException("Index out of range");
	}
	/**
	 * Helper function that gets the texfield area and updates the number input
	 * @return the updated number
	 */
	public Double reader() {
		Double num;
		String str;
		str = text.getText();
		num = Double.valueOf(str);

		return num;
	}

	/**
	 * Helper function that sets the textfield with the number, and avoids NaN issues
	 * @param num
	 */
	public void writer(final Double num) {
		if (Double.isNaN(num)) {
			text.setText("");
		} else {
			text.setText(Double.toString(num));
		}
	}
}