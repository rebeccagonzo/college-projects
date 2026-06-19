package calculator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;

// This unit test is a simple unit test that subtracts two numbers; testing the subtraction mode.

public class CalculatorTest_Subtract {
    private static Calculator classUnderTest;


    @BeforeAll
    public static void setUp() {
        classUnderTest = new Calculator();
    }

    @DisplayName("Tests the subtraction function of the calculator, using twoOpOperations. This is Unit Test #2.")
    @Test
    void test_TwoOpOperations_Subtract() {
        classUnderTest.mode = Calculator.twoOperator.subtract;
        classUnderTest.num1 = 14.0;
        classUnderTest.num2 = 4.0;
        assertEquals(10.0, classUnderTest.twoOpOperations());
    }
}
