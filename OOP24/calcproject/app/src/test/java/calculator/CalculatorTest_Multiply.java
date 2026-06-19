package calculator;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;

public class CalculatorTest_Multiply {

    //declares a private static variable of the Calculator type
    //holds instance of calc to use in test methods 
    private static Calculator classUnderTest;

    @BeforeAll
    public static void setUp() {
        //creates instnaces of the of calculator class, the one being tested 
        classUnderTest = new Calculator();
    }

    @DisplayName("Tests the multiplication function of the calculator, using twoOpOperations. This is Unit Test #6.")
    @Test
    //method that handles operation 
    void test_TwoOpOperations_Multiply() {
        //making sure calculator is set up to multiply 2 numbers
        classUnderTest.mode = Calculator.twoOperator.multiply;
        //numbers being multipled 
        classUnderTest.num1 = 3.0;
        classUnderTest.num2 = 5.0;
        //clarify that our expected product of 15 matches the result by the calc method (twoOp..)
        assertEquals(15.0, classUnderTest.twoOpOperations());
    }
}
