package calculator;

//import buttons.PrimitiveBinary;
/**
 * This class takes care of the brains of the calculator by enumerating the
 * actions, and using a constructor that returns the appropriately enumerated
 * command,
 * which allows us to split into two operator and one operator calculations,
 * then using the
 * .operand allows us to do the actual calculation and return the right values.
 * Additional math functions can easily be added here.
 * 
 * @author Soria, Steckler, Tesic, Metsis
 */
public class Calculator {

	public enum twoOperator {
		normal, add, subtract, multiply, divide
	}

	public enum singleOperator {
		square, squareRoot, oneDevidedBy, cos, sin, tan, arcSin, arcCos, arcTan
	}

	public Double num1, num2;
	public twoOperator mode = twoOperator.normal;

	/**
	 * The final call in enumeration that returns the specificed operation result
	 * 
	 * @return returns the called operation's result
	 */
	public Double twoOpOperations() {
		if (mode == twoOperator.normal) {
			return num2;
		}
		if (mode == twoOperator.add) {
			return num1 + num2;
		}
		if (mode == twoOperator.subtract) {
			return num1 - num2;
		}
		if (mode == twoOperator.multiply) {
			return num1 * num2;
		}
		if (mode == twoOperator.divide) {
			return num1 / num2;
		}
		// never reach
		throw new Error();
	}

	/**
	 * Handles = operand, and calls Primitives if not = operand, updates the number
	 * parameters and returns as necessary
	 * if normal displays the buffer and clears the proper num values
	 * 
	 * @param newMode the method of operation being passed
	 * @param num     the number being calculated
	 * @return
	 */
	public Double twoOpCaller(twoOperator newMode, Double num) {
		if (mode == twoOperator.normal) {
			num2 = 0.0;
			num1 = num;
			mode = newMode;
			return Double.NaN;
		} else {
			num2 = num;
			num1 = twoOpOperations();
			mode = newMode;
			return num1;
		}
	}

	/**
	 * The caller for equal to determine if Primitives or =
	 * 
	 * @param num the number passed from the calculator
	 * @return
	 */
	public Double calculateEqual(Double num) {
		return twoOpCaller(twoOperator.normal, num);
	}

	/**
	 * Clears all numbers and text from the calculator
	 * 
	 * @return
	 */
	public Double reset() {
		num2 = 0.0;
		num1 = 0.0;
		mode = twoOperator.normal;

		return Double.NaN;
	}

	/**
	 * Caller function that passes the mode for a single operator function, and
	 * returns the proper value
	 * depending on which math button newMode is pressed for Squared, square root,
	 * 1/x, cos, sin, tan
	 * 
	 * @param newMode determines the operation type
	 * @param num     the number as input from buttons
	 * @return
	 */
	public Double calcScience(singleOperator newMode, Double num) {
		if (newMode == singleOperator.square) {
			return num * num;
		}
		if (newMode == singleOperator.squareRoot) {
			return Math.sqrt(num);
		}
		if (newMode == singleOperator.oneDevidedBy) {
			return 1 / num;
		}
		if (newMode == singleOperator.cos) {
			return Math.cos(num);
		}
		if (newMode == singleOperator.sin) {
			return Math.sin(num);
		}
		if (newMode == singleOperator.tan) {
			return Math.tan(num);
		}
		if (newMode == singleOperator.arcSin) {
			if (num < -1 || num > 1) {
				throw new IllegalArgumentException("Domain of arcSin is [-1, 1].");
			}
			return Math.asin(num);
		}
		if (newMode == singleOperator.arcCos) {
			if (num < -1 || num > 1) {
				throw new IllegalArgumentException("Domain of arcCos is [-1, 1].");
			}
			return Math.acos(num);
		}
		if (newMode == singleOperator.arcTan) {
			return Math.atan(num);
		}

		// never reach
		throw new Error();
	}

}
