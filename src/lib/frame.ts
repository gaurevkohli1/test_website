/**
 * One requestAnimationFrame scheduler for the whole page.
 * Callers queue a job on input (scroll, resize). Each frame runs every
 * job's `read` first, then every `write`, so layout is never thrashed.
 * No job queued → no frame requested → nothing draws while idle.
 */

export interface FrameJob {
  read: () => void;
  write: () => void;
}

const queue = new Set<FrameJob>();
let handle = 0;

function flush() {
  handle = 0;
  const jobs = Array.from(queue);
  queue.clear();
  for (const job of jobs) job.read();
  for (const job of jobs) job.write();
}

export function scheduleFrame(job: FrameJob) {
  queue.add(job);
  if (!handle) handle = requestAnimationFrame(flush);
}

export function cancelFrame(job: FrameJob) {
  queue.delete(job);
  if (queue.size === 0 && handle) {
    cancelAnimationFrame(handle);
    handle = 0;
  }
}
