type TaskFunction = () => Promise<void>;

class MemoryQueue {
    private queue: TaskFunction[] = [];
    private isProcessing: boolean = false;

    public enqueue(task: TaskFunction) {
        this.queue.push(task);
        this.processNext();
    }

    private async processNext() {
        if (this.isProcessing || this.queue.length === 0) {
            return;
        }

        this.isProcessing = true;
        const task = this.queue.shift();
        
        if (task) {
            try {
                await task();
            } catch (error) {
                console.error("Error processing task:", error);
            }
        }

        // Delay de enfriamiento preventivo (1500ms) entre tareas sucesivas
        // para dar tiempo al kernel de Linux a recolectar descriptores, PIDs e hilos de Chromium
        await new Promise(resolve => setTimeout(resolve, 1500));

        this.isProcessing = false;
        // Continue processing if there are more tasks
        this.processNext();
    }
}

export const taskQueue = new MemoryQueue();
