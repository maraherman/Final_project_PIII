package com.university.qa_system.socket;

import java.io.*;
import java.net.Socket;

public class SocketClient {
    public static void main(String[] args) throws Exception {
        try (Socket s = new Socket("localhost", 9090);
             BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream()));
             BufferedWriter out = new BufferedWriter(new OutputStreamWriter(s.getOutputStream()))) {

            System.out.println(in.readLine()); // welcome

            out.write("SUBJECTS\n");
            out.flush();

            System.out.println("Server says: " + in.readLine());
        }
    }
}
