public class BigOh {
    public static void main(String args[]) {
            int[] arr = null;
            int[] sorted_array = null;
            int result;
            
            //if ran with initalized array it works! bubblesort does not :(
          //arr = new int[]{1, 2, 3, 4, 5};
            
            try{
                printFirst(arr);
            } catch (Exception e){
                System.out.println("an error at printFirst: ");
                e.printStackTrace();
            }
            

            result = binarySearch(arr, 5);
            System.out.println("Index of array with binary search result is " + result + "\n");

            result = linearSearch(arr, 5);
            System.out.println("Index of array with linear search result is " + result + "\n");

            sorted_array = bubbleSort(arr);
            // print out array
            try {
            if (sorted_array != null) {
            System.out.println("The array after the bubble sort is:");
            for (int i = 0; i < sorted_array.length; i++) {
                System.out.print(sorted_array[i] + " ");
            }
             } else {
            System.out.println("Error: Sorted array is null.");
        
        }
            } catch (Exception e) {
                System.out.println("An error occurred: " + e.getMessage());
                e.printStackTrace();
    
    }
}
        
    // O(1)
    public static void printFirst(int[] arr) throws Exception {
        try {
            //if the array isn't null, print out 1st! 
            if (arr != null && arr.length > 0)
                System.out.println("Print out the first element of array " + arr[0]);
        } catch (Exception e) {
            //otherwise print the exception
            System.out.println("error @ 1");
            e.printStackTrace();
        }
    }

    // O(log(n))
    public static int binarySearch(int[] arr, int target) {
        int left = 0;
        int right = 0;
        try {
            right = arr.length - 1;
            while (left <= right) {
                int mid = left + (right - left) / 2;
                if (arr[mid] == target) {
                    return mid;
                } else if (arr[mid] < target) {
                    left = mid + 1;
                } else {
                    right = mid - 1;
                }
            }
        } catch (Exception e) {
            System.out.println("Array is null: " + e.getMessage());
        }
        return -1;
    }

    // O(n)
    public static int linearSearch(int[] arr, int target) {

        try {
            for (int i = 0; i < arr.length; i++) {
                if (arr[i] == target) {
                    return i;
                }
            }
        } catch (NullPointerException e) {
            System.out.println("Array is null: " + e.getMessage());
        }
        return -1;
    }

    // O(n^2)
    public static int[] bubbleSort(int[] arr) {
        int n;
        try {
            n = arr.length;
            for (int i = 0; i < n - 1; i++) {
                for (int j = 0; j < n - i - 1; j++) {
                    if (arr[j] > arr[j + 1]) {
                        int temp = arr[j];
                        arr[j] = arr[j + 1];
                        arr[j + 1] = temp;
                    }
                }
            }
        } catch (NullPointerException e) {
            System.out.println("Array is null: " + e.getMessage());
        }
        return (arr);
    }

}
