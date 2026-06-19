import java.util.*;

/**
 * This runnable executes a sort algorithm.
 * When two elements are compared, the algorithm
 * pauses and updates a panel.
 */
public class SortPrep {
   private Double[] values;
   private ArrayComponent panel;
   private static final int DELAY = 100;

   /**
    * Constructs the sorter.
    * 
    * @param values the array to sort
    * @param panel  the panel for displaying the array
    */
   public SortPrep(Double[] values, ArrayComponent panel) {
      this.values = values;
      this.panel = panel;
   }

   // This is the code that is run by (any) thread instance that has had
   // an instance of Sorter passed to it. See AnimationTester.java
   public void prepareToSort() {
      // Define and instantiate a comparator for Doubles.
      // Comparator is a 'funtional interface' provided by Java that
      // has default methods that can be overridden. A Functional Interface
      // can be thought of a group of methods that are not associated
      // with any class
      Comparator<Double> comp = new Comparator<Double>() {
         public int compare(Double d1, Double d2) {
            // Draw the bars with the current sorting of the arrays
            // and fill the ones whose values match d1 and d2.
            panel.setValues(values, d1, d2);
            // Sleep a while and then when the sleep returns an exception
            // interrupt who ever else is running and run me again.
            try {
               Thread.sleep(DELAY);
            } catch (InterruptedException exception) {
               Thread.currentThread().interrupt();
            }
            // Return 0 if d1 and d2 are equal.
            // negative integer if d1 is less than d2
            // positive integer if d2 is greater than d2
            return (d1).compareTo(d2);
         }
      };
      // commenting out unneccesary code from previous program
      // int mid = values.length/2;
      // Runnable r1 = new MergeSorter<>(values,0,mid,comp);
      // Runnable r2 = new MergeSorter<>(values,mid+1,values.length-1,comp);
      // Thread t1 = new Thread(r1,"LeftHalf");
      // Thread t2 = new Thread(r2,"RightHalf");

      // implementation of task 2
      int quarterthread = values.length / 4;
      // represent tasks that can be executed by threads.
      // They encapsulate the sorting operation to be performed on different portions
      // of the array.

      //values - array, 0 - index to be sorted by r1, quarter-1 r1 will sort 1st quarter
      Runnable r1 = new MergeSorter<>(values, 0, quarterthread - 1, comp);
      Runnable r2 = new MergeSorter<>(values, quarterthread, 2 * quarterthread - 1, comp);
      Runnable r3 = new MergeSorter<>(values, 2 * quarterthread, 3 * quarterthread - 1, comp);
      Runnable r4 = new MergeSorter<>(values, 3 * quarterthread, values.length - 1, comp);

      // labeling & creating the threads
      Thread t1 = new Thread(r1, "1st Quarter");
      Thread t2 = new Thread(r2, "2nd Quarter");
      Thread t3 = new Thread(r3, "3rd Quarter");
      Thread t4 = new Thread(r4, "4th Quarter");

      // threads are started, starts the execution of their run()
      // method
      t1.start();
      t2.start();
      t3.start();
      t4.start();

      try {
         // each join() statement is called on a thread (t1, t2, t3, t4),
         // causing the main thread to pause and wait for the respective
         // thread to complete its execution.

         // makes sure the main thread doesnt continue merging & waits to update panel until merging is done
         t1.join();
         t2.join();
         t3.join();
         t4.join();
      } catch (InterruptedException e) {
         System.out.println("Warning: Could not join at least one thread: " + e);
      } finally {
         //Merges two subarrays into a SINGLE sorted array w 2 arrays w/ specified index
         //combining smaller portions of the array until its all sorted 

         //1st - dividing and sorting 1st 2 quarts
         MergeSorter.merge(values, 0, quarterthread - 1, 2 * quarterthread - 1, comp);
         //2nd - larger array portions 2nd 2 quarts
         MergeSorter.merge(values, 2 * quarterthread, 3 * quarterthread - 1, values.length - 1, comp);
         //3rd - most of the array is sorted, remaining larger portions will be sorted, joining the halfs
         MergeSorter.merge(values, 0, 2 * quarterthread - 1, values.length - 1, comp);
         //final pretty sorted array 
         panel.setValues(values, null, null);
      }
   }

}
