package calculator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;

// This unit test subtracts and then divides. An int is used in the intermediate step, and then the equation is divided. 

public class CalculatorTest_Subtract_Divide {
    private static Calculator classUnderTest;


    @BeforeAll
    public static void setUp() {
        classUnderTest = new Calculator();
    }

    @DisplayName("Tests the subtraction function of the calculator, and then the division function, using twoOpOperations. This is Unit Test #4.")
    @Test
    void test_TwoOpOperations_Subtract_Divide() {
        classUnderTest.mode = Calculator.twoOperator.subtract;
        classUnderTest.num1 = 14.0;
        classUnderTest.num2 = 4.0;
        double result1 = classUnderTest.twoOpOperations();
        classUnderTest.mode = Calculator.twoOperator.divide;
        classUnderTest.num1 = result1;
        classUnderTest.num2 = 2.0;
        assertEquals(5.0, classUnderTest.twoOpOperations());
    }
}
