package cn.toside.anylisten.mobile.modules

import java.util.concurrent.ArrayBlockingQueue
import java.util.concurrent.ThreadFactory
import java.util.concurrent.ThreadPoolExecutor
import java.util.concurrent.TimeUnit

internal fun boundedExecutor(threadCount: Int, queueCapacity: Int, threadName: String): ThreadPoolExecutor =
  ThreadPoolExecutor(
    threadCount,
    threadCount,
    0L,
    TimeUnit.MILLISECONDS,
    ArrayBlockingQueue<Runnable>(queueCapacity),
    ThreadFactory { runnable ->
      Thread(runnable, threadName).apply { priority = Thread.NORM_PRIORITY - 1 }
    },
    ThreadPoolExecutor.AbortPolicy(),
  )
