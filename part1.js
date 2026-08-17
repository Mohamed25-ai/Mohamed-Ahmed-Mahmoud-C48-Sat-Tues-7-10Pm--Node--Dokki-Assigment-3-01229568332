/*
1-The event loop is the heart of Node.js. It enables non-blocking I/O 
by processing callbacks and managing the execution of asynchronous operations.

2-Libuv is a C library that provides the event loop and handles asynchronous I/O 
operations like file system access, DNS lookups, and networking.
it controls that what operation executed with event loop or executed with thread pool.

3-It uses event loop in asynchronous operations the main thread give this operation to event loop 
and after finshed it returend to execution stack to continue.

4-
Call Stack: Keeps track of the functions currently being executed. JavaScript code runs here.
Event Queue: Stores callbacks of completed asynchronous operations waiting to be executed.
The Event Loop is what makes Node.js non-blocking and asynchronous. Think of it as a traffic
controller that decides when and how tasks (synchronous and asynchronous) should run.

5-The Node.js Thread Pool is provided by libuv and is used for certain operations that cannot efficiently be handled asynchronously 
by the operating system, such as some file system, DNS, crypto, and compression operations.
By default, the thread pool has 4 threads.
UV_THREADPOOL_SIZE=8 node app.js

6-Blocking code keeps the main JavaScript thread busy
and prevents the Event Loop from handling other requests until the operation finishes.
Non-blocking code starts the operation and allows Node.js to continue 
executing other code while waiting for the operation to complete.

*/
