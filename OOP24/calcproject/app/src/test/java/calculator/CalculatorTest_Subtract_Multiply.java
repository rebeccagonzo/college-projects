package calculator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;

// This unit test subtracts and then multiplies. An int is used in the intermediate step, and then the equation is multiplied. 

public class CalculatorTest_Subtract_Multiply {
    private static Calculator classUnderTest;


    @BeforeAll
    public static void setUp() {
        classUnderTest = new Calculator();
    }

    @DisplayName("Tests the subtraction function of the calculator, and then multiplies the value using twoOpOperations. This is Unit Test #5.")
    @Test
    void test_TwoOpOperations_Subtract_Multiply() {
        classUnderTest.mode = Calculator.twoOperator.subtract;
        classUnderTest.num1 = 8.0;
        classUnderTest.num2 = 2.0;
        double result1 = classUnderTest.twoOpOperations();
        classUnderTest.mode = Calculator.twoOperator.multiply;
        classUnderTest.num1 = result1;
        classUnderTest.num2 = 4.0;
        assertEquals(24.0, classUnderTest.twoOpOperations());
    }
}
