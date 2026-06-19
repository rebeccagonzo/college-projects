import java.util.PriorityQueue;
import java.util.Iterator;
import java.util.Comparator;

public class SquareRootPriorityQueue {
    public static void main(String[] args) {
        

        PriorityQueue<Integer> priorityQueue = new PriorityQueue<>(squareRootComparator);

        // Adding elements
        priorityQueue.add(16);
        priorityQueue.add(10);
        priorityQueue.add(25);
        priorityQueue.add(3);
        priorityQueue.add(4);
        priorityQueue.add(33);
        priorityQueue.add(81);
        priorityQueue.add(256);

        Iterator<Integer> iterator = priorityQueue.iterator();
        while (iterator.hasNext()) {
            System.out.println(iterator.next());
        }

        // Polling elements (removes the elements as it reads them)
        while (!priorityQueue.isEmpty()) {
            System.out.println(priorityQueue.poll());
        }
    }


    public static Comparator<Integer> squareRootComparator = (a, b) -> {
        boolean aIsSquare = Math.sqrt(a) % 1 == 0;
        boolean bIsSquare = Math.sqrt(b) % 1 == 0;

        if (aIsSquare && !bIsSquare) {
            System.out.println("a has priority!");
            return -1; // a has priority
        } else if (!aIsSquare && bIsSquare) {
            System.out.println("b has priority!");
            return 1; // b has priority
        }
        System.out.println("natural order!:");
        return Integer.compare(a, b); // Natural order if both or neither are square
    };
}
