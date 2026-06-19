package calculator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;


public class CalculatorTest_Divide {
    private static Calculator classUnderTest;
 
    @BeforeAll
    public static void setUp() {
        classUnderTest = new Calculator();
    }
 
    @DisplayName("Tests the division function of the calculator, using twoOpOperations. This is Unit Test #7.")
    @Test
    void test_TwoOpOperations_Divide() {
        classUnderTest.mode = Calculator.twoOperator.divide;
        classUnderTest.num1 = 25.0;
        classUnderTest.num2 = 5.0;
        assertEquals(5.0, classUnderTest.twoOpOperations());
    }
}