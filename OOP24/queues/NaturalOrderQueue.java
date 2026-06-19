import java.util.PriorityQueue;

public class NaturalOrderQueue {
    public static void main(String[] args) {
        PriorityQueue<Integer> priorityQueue = new PriorityQueue<>();

        // Adding elements
        priorityQueue.add(10);
        priorityQueue.add(5);
        priorityQueue.add(20);
        priorityQueue.add(1);
        priorityQueue.add(57);
        priorityQueue.add(0);
        priorityQueue.add(103);

        // Polling elements
        while (!priorityQueue.isEmpty()) {
            System.out.println(priorityQueue.poll());
        }
    }
}