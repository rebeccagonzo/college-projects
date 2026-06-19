package calculator;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import static org.junit.jupiter.api.Assertions.*;

// This unit test is a simple unit test that adds two numbers together; testing the addition mode.

public class CalculatorTest_Add {
    private static Calculator classUnderTest;


    @BeforeAll
    public static void setUp() {
        classUnderTest = new Calculator();
    }

    @DisplayName("Tests the addition function of the calculator, using twoOpOperations. This is Unit Test #1.")
    @Test
    void test_TwoOpOperations_Add() {
        classUnderTest.mode = Calculator.twoOperator.add;
        classUnderTest.num1 = 10.0;
        classUnderTest.num2 = 3.0;
        assertEquals(13.0, classUnderTest.twoOpOperations());
    }
}
