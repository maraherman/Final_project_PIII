package com.university.qa_system.socket;

import com.university.qa_system.service.SubjectService;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.io.*;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@Component
public class SocketServer {

    private final SubjectService subjectService;
    private final ExecutorService pool = Executors.newFixedThreadPool(10);

    public SocketServer(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @PostConstruct
    public void start() {
        Thread t = new Thread(this::runServer, "tcp-server");
        t.setDaemon(true);
        t.start();
    }

    private void runServer() {
        try (ServerSocket server = new ServerSocket(9090)) {
            System.out.println("TCP server started on port 9090");

            while (true) {
                Socket client = server.accept();
                pool.submit(() -> handleClient(client)); // <-- aici bifezi și THREADS pentru multiple clients
            }
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    private void handleClient(Socket client) {
        try (client;
             BufferedReader in = new BufferedReader(new InputStreamReader(client.getInputStream()));
             BufferedWriter out = new BufferedWriter(new OutputStreamWriter(client.getOutputStream()))) {

            out.write("Welcome. Commands: PING | SUBJECTS\n");
            out.flush();

            String line = in.readLine();
            if (line == null) return;

            if (line.equalsIgnoreCase("PING")) {
                out.write("PONG\n");
            } else if (line.equalsIgnoreCase("SUBJECTS")) {
                var subjects = subjectService.listAll();
                out.write(subjects.toString() + "\n");
            } else {
                out.write("ERR unknown command\n");
            }
            out.flush();

        } catch (Exception ignored) {}
    }
}
