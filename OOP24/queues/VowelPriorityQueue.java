import java.util.PriorityQueue;
import java.util.Comparator;

public class VowelPriorityQueue {
    // Prioritizes the strings in the queue by how many vowels they have.
    public static void main(String[] args) {

        PriorityQueue<String> priorityQueue = new PriorityQueue<>(vowelComparator);

        // Adding elements
        priorityQueue.add("automobile");
        priorityQueue.add("cake");
        priorityQueue.add("camera");
        priorityQueue.add("cat");
        priorityQueue.add("education");
        priorityQueue.add("equatorial");
        priorityQueue.add("rotate");
        priorityQueue.add("operation");
        priorityQueue.add("time");

        // Polling elements
        System.out.println("Printing what's in the queue in order of how many vowels they have");
        while (!priorityQueue.isEmpty()) {
            System.out.println(priorityQueue.poll());
        }
    }

    private static int countVowels(String str) {
        int count = 0;
        for (char ch : str.toLowerCase().toCharArray()) {
            if (ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u') {
                count++;
            }
        }
        return count;
    }
    // Nested Class, only referenced by VowelPriorityQueue. 
    public static Comparator<String> vowelComparator = (a, b) -> {
        int vowelCountA = countVowels(a);
        int vowelCountB = countVowels(b);
        if (vowelCountA == vowelCountB) {
            return a.compareTo(b); // Use natural ordering if vowel counts are equal
        }
        return Integer.compare(vowelCountA, vowelCountB); // Otherwise, fewer vowels have priority
    };
}
