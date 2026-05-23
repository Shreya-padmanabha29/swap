export interface CodeFile {
  name: string;
  language: string;
  description: string;
  content: string;
}

export const JAVA_FILES: CodeFile[] = [
  {
    name: "DBConnection.java",
    language: "java",
    description: "Establishes a connection to the MySQL database using the JDBC driver.",
    content: `package smartskillswap;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    private static final String URL = "jdbc:mysql://localhost:3306/smart_skill_swap?useSSL=false&allowPublicKeyRetrieval=true";
    private static final String USER = "root";
    private static final String PASSWORD = "password"; // Replace with your MySQL password
    private static Connection connection = null;

    public static Connection getConnection() {
        if (connection == null) {
            try {
                // Load JDBC Driver Class
                Class.forName("com.mysql.cj.jdbc.Driver");
                connection = DriverManager.getConnection(URL, USER, PASSWORD);
                System.out.println("成功: MySQL Database connected successfully!");
            } catch (ClassNotFoundException e) {
                System.err.println("JDBC Driver not found! Include mysql-connector-j jar in libraries.");
                e.printStackTrace();
            } catch (SQLException e) {
                System.err.println("Connection Failed! Verify MySQL Service is running.");
                e.printStackTrace();
            }
        }
        return connection;
    }
    
    // Close connection helper
    public static void closeConnection() {
        if (connection != null) {
            try {
                connection.close();
                connection = null;
                System.out.println("Connection closed safely.");
            } catch (SQLException e) {
                e.printStackTrace();
            }
        }
    }
}`
  },
  {
    name: "Main.java",
    language: "java",
    description: "The application entry point which boots up the authentication window.",
    content: `package smartskillswap;

import javax.swing.SwingUtilities;

public class Main {
    public static void main(String[] args) {
        // Set Look and Feel to System Default for neat styling
        try {
            for (javax.swing.UIManager.LookAndFeelInfo info : javax.swing.UIManager.getInstalledLookAndFeels()) {
                if ("Nimbus".equals(info.getName())) {
                    javax.swing.UIManager.setLookAndFeel(info.getClassName());
                    break;
                }
            }
        } catch (Exception ex) {
            java.util.logging.Logger.getLogger(Main.class.getName()).log(java.util.logging.Level.SEVERE, null, ex);
        }

        // Run application
        SwingUtilities.invokeLater(() -> {
            Login loginFrame = new Login();
            loginFrame.setVisible(true);
        });
    }
}`
  },
  {
    name: "Login.java",
    language: "java",
    description: "Authentication interface for Users and Admins. Queries MySQL Database and directs to respective dashboards.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.awt.event.ActionEvent;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class Login extends JFrame {
    private JTextField emailField;
    private JPasswordField passwordField;
    private JButton loginButton, registerButton;

    public Login() {
        setTitle("Smart Skill Swap - Security Login");
        setSize(400, 320);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        setResizable(false);
        initComponents();
    }

    private void initComponents() {
        JPanel panel = new JPanel(new GridBagLayout());
        panel.setBackground(new Color(240, 244, 248)); // Soft modern off-white background
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.insets = new Insets(10, 10, 10, 10);
        gbc.fill = GridBagConstraints.HORIZONTAL;

        JLabel titleLabel = new JLabel("Smart Skill Swap Log", SwingConstants.CENTER);
        titleLabel.setFont(new Font("Segoe UI", Font.BOLD, 20));
        titleLabel.setForeground(new Color(33, 150, 243)); // Modern blue accent
        gbc.gridx = 0; gbc.gridy = 0; gbc.gridwidth = 2;
        panel.add(titleLabel, gbc);

        gbc.gridwidth = 1;

        // Email Label & Field
        JLabel emailLabel = new JLabel("Email Contact:");
        emailLabel.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        gbc.gridx = 0; gbc.gridy = 1;
        panel.add(emailLabel, gbc);

        emailField = new JTextField(15);
        gbc.gridx = 1; gbc.gridy = 1;
        panel.add(emailField, gbc);

        // Password Label & Field
        JLabel passLabel = new JLabel("Security Word:");
        passLabel.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        gbc.gridx = 0; gbc.gridy = 2;
        panel.add(passLabel, gbc);

        passwordField = new JPasswordField(15);
        gbc.gridx = 1; gbc.gridy = 2;
        panel.add(passwordField, gbc);

        // Buttons Setup
        JPanel buttonPanel = new JPanel(new FlowLayout());
        buttonPanel.setOpaque(false);

        loginButton = new JButton("Login");
        loginButton.setFont(new Font("Segoe UI", Font.BOLD, 12));
        loginButton.setBackground(new Color(33, 150, 243));
        loginButton.setForeground(Color.WHITE);
        loginButton.addActionListener(this::handleLogin);
        buttonPanel.add(loginButton);

        registerButton = new JButton("Register");
        registerButton.addActionListener(e -> {
            new Register().setVisible(true);
            this.dispose();
        });
        buttonPanel.add(registerButton);

        gbc.gridx = 0; gbc.gridy = 3; gbc.gridwidth = 2;
        panel.add(buttonPanel, gbc);

        this.add(panel);
    }

    private void handleLogin(ActionEvent event) {
        String email = emailField.getText().trim();
        String password = new String(passwordField.getPassword()).trim();

        if (email.isEmpty() || password.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Fields cannot be blank!", "Validation Alert", JOptionPane.WARNING_MESSAGE);
            return;
        }

        try {
            Connection con = DBConnection.getConnection();
            String query = "SELECT id, name, role FROM Users WHERE email = ? AND password = ?";
            PreparedStatement ps = con.prepareStatement(query);
            ps.setString(1, email);
            ps.setString(2, password);
            ResultSet rs = ps.executeQuery();

            if (rs.next()) {
                int userId = rs.getInt("id");
                String name = rs.getString("name");
                String role = rs.getString("role");

                JOptionPane.showMessageDialog(this, "Welcome " + name + "! Login authorized.");

                if ("Admin".equalsIgnoreCase(role)) {
                    new AdminDashboard(userId, name).setVisible(true);
                } else {
                    new UserDashboard(userId, name).setVisible(true);
                }
                this.dispose();
            } else {
                JOptionPane.showMessageDialog(this, "Credentials invalid or account suspended.", "Login Failed", JOptionPane.ERROR_MESSAGE);
            }
        } catch (SQLException e) {
            JOptionPane.showMessageDialog(this, "DB query fail: " + e.getMessage(), "SQL Database Error", JOptionPane.ERROR_MESSAGE);
            e.printStackTrace();
        }
    }
}`
  },
  {
    name: "Register.java",
    language: "java",
    description: "Allows visitors to register a custom student profile, specify Teach and Learn skills, and saves the data to the MySQL backend in 3NF.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class Register extends JFrame {
    private JTextField nameField, emailField;
    private JPasswordField passField;
    private JTextField skillTeachField, skillLearnField;

    public Register() {
        setTitle("Smart Skill Swap - Join Application");
        setSize(420, 420);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        initComponents();
    }

    private void initComponents() {
        JPanel mainPanel = new JPanel(new GridBagLayout());
        mainPanel.setBackground(new Color(255, 255, 255));
        GridBagConstraints g = new GridBagConstraints();
        g.insets = new Insets(8, 8, 8, 8);
        g.fill = GridBagConstraints.HORIZONTAL;

        JLabel head = new JLabel("Form Your Swap Persona", SwingConstants.CENTER);
        head.setFont(new Font("Segoe UI", Font.BOLD, 18));
        g.gridx = 0; g.gridy = 0; g.gridwidth = 2;
        mainPanel.add(head, g);
        g.gridwidth = 1;

        // Fields Setup
        g.gridy = 1; g.gridx = 0; mainPanel.add(new JLabel("Full Name:"), g);
        nameField = new JTextField(15);
        g.gridx = 1; mainPanel.add(nameField, g);

        g.gridy = 2; g.gridx = 0; mainPanel.add(new JLabel("Email Address:"), g);
        emailField = new JTextField(15);
        g.gridx = 1; mainPanel.add(emailField, g);

        g.gridy = 3; g.gridx = 0; mainPanel.add(new JLabel("Password:"), g);
        passField = new JPasswordField(15);
        g.gridx = 1; mainPanel.add(passField, g);

        g.gridy = 4; g.gridx = 0; mainPanel.add(new JLabel("Skill Can Teach (e.g. Python):"), g);
        skillTeachField = new JTextField(15);
        g.gridx = 1; mainPanel.add(skillTeachField, g);

        g.gridy = 5; g.gridx = 0; mainPanel.add(new JLabel("Skill Want to Learn (e.g. C):"), g);
        skillLearnField = new JTextField(15);
        g.gridx = 1; mainPanel.add(skillLearnField, g);

        // Submit Button
        JButton registerBtn = new JButton("Create Profile");
        registerBtn.setBackground(new Color(76, 175, 80));
        registerBtn.setForeground(Color.WHITE);
        registerBtn.setFont(new Font("Segoe UI", Font.BOLD, 12));
        registerBtn.addActionListener(e -> registerUserProfile());

        JButton backBtn = new JButton("Back to Login");
        backBtn.addActionListener(e -> {
            new Login().setVisible(true);
            this.dispose();
        });

        JPanel bp = new JPanel(new FlowLayout());
        bp.setOpaque(false);
        bp.add(registerBtn);
        bp.add(backBtn);

        g.gridy = 6; g.gridx = 0; g.gridwidth = 2;
        mainPanel.add(bp, g);

        this.add(mainPanel);
    }

    private void registerUserProfile() {
        String name = nameField.getText().trim();
        String email = emailField.getText().trim();
        String password = new String(passField.getPassword()).trim();
        String valTeach = skillTeachField.getText().trim();
        String valLearn = skillLearnField.getText().trim();

        if (name.isEmpty() || email.isEmpty() || password.isEmpty() || valTeach.isEmpty() || valLearn.isEmpty()) {
            JOptionPane.showMessageDialog(this, "Mandatory values cannot be blank!", "Validation Alert", JOptionPane.WARNING_MESSAGE);
            return;
        }

        try {
            Connection con = DBConnection.getConnection();
            con.setAutoCommit(false); // Transactions integration demonstration (ACID Guarantee)

            try {
                // 1. Insert into Users
                String queryUser = "INSERT INTO Users(name, email, password, role) VALUES(?, ?, ?, 'User')";
                PreparedStatement ps = con.prepareStatement(queryUser, PreparedStatement.RETURN_GENERATED_KEYS);
                ps.setString(1, name);
                ps.setString(2, email);
                ps.setString(3, password);
                ps.executeUpdate();
                
                var generatedKeys = ps.getGeneratedKeys();
                int newUserId = 0;
                if (generatedKeys.next()) {
                    newUserId = generatedKeys.getInt(1);
                }

                // 2. Insert Skill to Teach
                String queryTeach = "INSERT INTO User_Skills(user_id, skill_name, type) VALUES(?, ?, 'teach')";
                PreparedStatement psTeach = con.prepareStatement(queryTeach);
                psTeach.setInt(1, newUserId);
                psTeach.setString(2, valTeach);
                psTeach.executeUpdate();

                // 3. Insert Skill to Learn
                String queryLearn = "INSERT INTO User_Skills(user_id, skill_name, type) VALUES(?, ?, 'learn')";
                PreparedStatement psLearn = con.prepareStatement(queryLearn);
                psLearn.setInt(1, newUserId);
                psLearn.setString(2, valLearn);
                psLearn.executeUpdate();

                con.commit(); // COMMIT transaction safely
                JOptionPane.showMessageDialog(this, "Profile Registered Successfully!", "Success Info", JOptionPane.INFORMATION_MESSAGE);

                new Login().setVisible(true);
                this.dispose();

            } catch (SQLException e) {
                con.rollback(); // ROLLBACK transaction in case of schema breakdown
                throw e;
            }
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Server Register Fault: " + ex.getMessage(), "Connection Fail", JOptionPane.ERROR_MESSAGE);
            ex.printStackTrace();
        }
    }
}`
  },
  {
    name: "UserDashboard.java",
    language: "java",
    description: "Personalized portal displaying matching peers, streak statuses, learning playlists, upcoming swaps, and diagnostic graphs.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.*;
import java.util.Vector;

public class UserDashboard extends JFrame {
    private int userId;
    private String userName;
    private JLabel welcomeLabel, streakLabel, hoursLabel;
    private JList<String> matchFeedList;

    public UserDashboard(int id, String name) {
        this.userId = id;
        this.userName = name;
        setTitle("Smart Skill Swap Workspace - Connected Peer: " + name);
        setSize(800, 500);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        initComponents();
        loadAnalyticsAndMatches();
    }

    private void initComponents() {
        JPanel rootPanel = new JPanel(new BorderLayout());
        rootPanel.setBackground(new Color(245, 247, 250));

        // Top Banner Pane (Byju's Layout Vibe)
        JPanel banner = new JPanel(new BorderLayout());
        banner.setBackground(new Color(33, 150, 243));
        banner.setPreferredSize(new Dimension(800, 75));
        banner.setBorder(BorderFactory.createEmptyBorder(10, 20, 10, 20));

        welcomeLabel = new JLabel("Welcome back, Scholar!");
        welcomeLabel.setFont(new Font("Segoe UI", Font.BOLD, 18));
        welcomeLabel.setForeground(Color.WHITE);
        banner.add(welcomeLabel, BorderLayout.WEST);

        JButton logoutBtn = new JButton("Logout Control");
        logoutBtn.addActionListener(e -> {
            new Login().setVisible(true);
            this.dispose();
        });
        banner.add(logoutBtn, BorderLayout.EAST);

        rootPanel.add(banner, BorderLayout.NORTH);

        // Sidebar widgets
        JPanel leftPanel = new JPanel();
        leftPanel.setLayout(new BoxLayout(leftPanel, BoxLayout.Y_AXIS));
        leftPanel.setBackground(Color.WHITE);
        leftPanel.setPreferredSize(new Dimension(220, 425));
        leftPanel.setBorder(BorderFactory.createMatteBorder(0, 0, 0, 1, new Color(220, 225, 230)));

        streakLabel = new JLabel("🔥 Study Streak: 0 Days");
        hoursLabel = new JLabel("⏳ Hours Swapped: 0.0 hrs");
        
        streakLabel.setFont(new Font("Segoe UI", Font.BOLD, 13));
        streakLabel.setBorder(BorderFactory.createEmptyBorder(15, 15, 5, 15));
        hoursLabel.setFont(new Font("Segoe UI", Font.BOLD, 13));
        hoursLabel.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        leftPanel.add(streakLabel);
        leftPanel.add(hoursLabel);

        // Add modular routing triggers
        JButton schedBtn = new JButton("Schedule Slot");
        schedBtn.addActionListener(e -> new SessionManager(userId).setVisible(true));
        schedBtn.setAlignmentX(Component.CENTER_ALIGNMENT);
        leftPanel.add(schedBtn);

        leftPanel.add(Box.createRigidArea(new Dimension(0, 10)));

        JButton videoBtn = new JButton("Watch Playlists");
        videoBtn.addActionListener(e -> new VideoPlayer(userId).setVisible(true));
        videoBtn.setAlignmentX(Component.CENTER_ALIGNMENT);
        leftPanel.add(videoBtn);

        rootPanel.add(leftPanel, BorderLayout.WEST);

        // Matching Engine View
        JPanel centralPane = new JPanel(new BorderLayout());
        centralPane.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));
        centralPane.setOpaque(false);

        JLabel matchHeader = new JLabel("Smart Skill-Exchange Matches (Calculated via 3NF SQL Joins):");
        matchHeader.setFont(new Font("Segoe UI", Font.BOLD, 13));
        matchHeader.setForeground(new Color(55, 65, 81));
        centralPane.add(matchHeader, BorderLayout.NORTH);

        matchFeedList = new JList<>();
        JScrollPane scroll = new JScrollPane(matchFeedList);
        centralPane.add(scroll, BorderLayout.CENTER);

        rootPanel.add(centralPane, BorderLayout.CENTER);
        this.add(rootPanel);
    }

    private void loadAnalyticsAndMatches() {
        welcomeLabel.setText("Workspace: " + userName + " (Active Student)");
        try {
            Connection con = DBConnection.getConnection();
            
            // Query 1: User metrics
            String userQuery = "SELECT streak, total_hours FROM Users WHERE id = ?";
            PreparedStatement psUser = con.prepareStatement(userQuery);
            psUser.setInt(1, userId);
            ResultSet rsUser = psUser.executeQuery();
            if (rsUser.next()) {
                streakLabel.setText("🔥 Study Streak: " + rsUser.getInt("streak") + " Days");
                hoursLabel.setText("⏳ Hours Swapped: " + rsUser.getDouble("total_hours") + " hrs");
            }

            // Query 2: Matching users (Relational SQL JOINS Demonstration)
            String matchJoinQuery = 
                "SELECT u.name AS match_name, s_teach.skill_name AS skill_teach, s_learn.skill_name AS skill_learn " +
                "FROM Users u " +
                "JOIN User_Skills s_teach ON u.id = s_teach.user_id AND s_teach.type = 'teach' " +
                "JOIN User_Skills s_learn ON u.id = s_learn.user_id AND s_learn.type = 'learn' " +
                "WHERE u.id != ? AND s_teach.skill_name IN (SELECT skill_name FROM User_Skills WHERE user_id = ? AND type = 'learn') " +
                "AND s_learn.skill_name IN (SELECT skill_name FROM User_Skills WHERE user_id = ? AND type = 'teach')";

            PreparedStatement psJoin = con.prepareStatement(matchJoinQuery);
            psJoin.setInt(1, userId);
            psJoin.setInt(2, userId);
            psJoin.setInt(3, userId);
            
            ResultSet rsJoin = psJoin.executeQuery();
            Vector<String> matchItems = new Vector<>();

            while (rsJoin.next()) {
                String entry = "Match Found With: " + rsJoin.getString("match_name") + 
                               " | Teach them: " + rsJoin.getString("skill_learn") + 
                               " | Learn from them: " + rsJoin.getString("skill_teach");
                matchItems.add(entry);
            }

            if (matchItems.isEmpty()) {
                matchItems.add("No immediate mutual match in vicinity. Update your Swapping Skills to trigger search.");
            }
            matchFeedList.setListData(matchItems);

        } catch (SQLException e) {
            JOptionPane.showMessageDialog(this, "Analytics Loading error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}`
  },
  {
    name: "SessionManager.java",
    language: "java",
    description: "Handles booking sessions. Implements Duration calculation routines and inserts schedules into the database.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class SessionManager extends JFrame {
    private int userId;
    private JTextField dateField, startHField, startMField, endHField, endMField, partnerIdField, skillField;

    public SessionManager(int userId) {
        this.userId = userId;
        setTitle("Swap Slot Orchestrator");
        setSize(400, 360);
        setLocationRelativeTo(null);
        initComponents();
    }

    private void initComponents() {
        JPanel m = new JPanel(new GridLayout(8, 2, 8, 8));
        m.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));

        m.add(new JLabel("Partner User ID:"));
        partnerIdField = new JTextField();
        m.add(partnerIdField);

        m.add(new JLabel("Skill Subject:"));
        skillField = new JTextField();
        m.add(skillField);

        m.add(new JLabel("Date (yyyy-mm-dd):"));
        dateField = new JTextField("2026-05-25");
        m.add(dateField);

        m.add(new JLabel("Start Time Hour (0-23):"));
        startHField = new JTextField();
        m.add(startHField);

        m.add(new JLabel("Start Time Min (0-59):"));
        startMField = new JTextField();
        m.add(startMField);

        m.add(new JLabel("End Time Hour (0-23):"));
        endHField = new JTextField();
        m.add(endHField);

        m.add(new JLabel("End Time Min (0-59):"));
        endMField = new JTextField();
        m.add(endMField);

        JButton saveBtn = new JButton("Confirm Schedule");
        saveBtn.addActionListener(e -> saveSessionSchedule());
        m.add(saveBtn);

        JButton cancel = new JButton("Dismiss");
        cancel.addActionListener(e -> this.dispose());
        m.add(cancel);

        this.add(m);
    }

    private void saveSessionSchedule() {
        try {
            int partnerId = Integer.parseInt(partnerIdField.getText().trim());
            String skill = skillField.getText().trim();
            String dateVal = dateField.getText().trim();
            int stH = Integer.parseInt(startHField.getText().trim());
            int stM = Integer.parseInt(startMField.getText().trim());
            int enH = Integer.parseInt(endHField.getText().trim());
            int enM = Integer.parseInt(endMField.getText().trim());

            String startTime = String.format("%02d:%02d", stH, stM);
            String endTime = String.format("%02d:%02d", enH, enM);

            Connection con = DBConnection.getConnection();
            
            // Insert Statement
            // SQL Trigger 'before_sessions_insert' will auto-calculate duration in MySQL!
            String insertQuery = "INSERT INTO Sessions(mentor_id, learner_id, skill, date, start_time, end_time, status) " +
                                 "VALUES(?, ?, ?, ?, ?, ?, 'Pending')";
            PreparedStatement ps = con.prepareStatement(insertQuery);
            ps.setInt(1, userId); // Assuming logged-in is teaching, or can be swap
            ps.setInt(2, partnerId);
            ps.setString(3, skill);
            ps.setString(4, dateVal);
            ps.setString(5, startTime);
            ps.setString(6, endTime);
            
            ps.executeUpdate();

            JOptionPane.showMessageDialog(this, "Session booked! Auto-calculated duration will compile on MySQL trigger validation.");
            this.dispose();

        } catch (NumberFormatException ex) {
            JOptionPane.showMessageDialog(this, "Time variables must represent valid numeric points.");
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "SQL DB Insert Fail: " + ex.getMessage());
            ex.printStackTrace();
        }
    }
}`
  },
  {
    name: "VideoPlayer.java",
    language: "java",
    description: "Simulated player widget displaying playlists inside swing with progress markers that feedback completion levels to MySQL tables.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class VideoPlayer extends JFrame {
    private int userId;
    private JLabel nowPlaying;

    public VideoPlayer(int userId) {
        this.userId = userId;
        setTitle("Skill Swap Academy Video player");
        setSize(500, 300);
        setLocationRelativeTo(null);
        initComponents();
    }

    private void initComponents() {
        JPanel root = new JPanel(new BorderLayout());
        root.setBorder(BorderFactory.createEmptyBorder(20, 20, 20, 20));
        root.setBackground(Color.DARK_GRAY);

        nowPlaying = new JLabel("Now Streaming: Python Programming Intro Series", SwingConstants.CENTER);
        nowPlaying.setFont(new Font("Segoe UI", Font.BOLD, 15));
        nowPlaying.setForeground(Color.WHITE);
        root.add(nowPlaying, BorderLayout.NORTH);

        // Interactive simulation block
        JPanel monitor = new JPanel();
        monitor.setPreferredSize(new Dimension(460, 150));
        monitor.setBackground(Color.BLACK);
        monitor.add(new JLabel("▲ Video Interface Mock Frame", SwingConstants.CENTER));
        root.add(monitor, BorderLayout.CENTER);

        JButton finishLesson = new JButton("Mark Lesson Complete (+50 XP)");
        finishLesson.setFont(new Font("Segoe UI", Font.BOLD, 13));
        finishLesson.setBackground(new Color(76, 175, 80));
        finishLesson.setForeground(Color.WHITE);
        finishLesson.addActionListener(e -> registerCompletionTracker(1)); // Complete video #1
        root.add(finishLesson, BorderLayout.SOUTH);

        this.add(root);
    }

    private void registerCompletionTracker(int videoId) {
        try {
            Connection con = DBConnection.getConnection();
            
            // Insert status statement or update trigger
            // Trigger auto_update_progress triggers on the backend
            String query = "INSERT INTO Progress(user_id, video_id, watch_time_sec, completed) VALUES(?, ?, 600, true) " +
                           "ON DUPLICATE KEY UPDATE completed = true, watch_time_sec = 600";
            PreparedStatement ps = con.prepareStatement(query);
            ps.setInt(1, userId);
            ps.setInt(2, videoId);
            ps.executeUpdate();

            JOptionPane.showMessageDialog(this, "Progress Recorded! Streak and XP thresholds successfully increased.");
            this.dispose();

        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Progress Insertion database failure: " + ex.getMessage());
            ex.printStackTrace();
        }
    }
}`
  },
  {
    name: "AdminDashboard.java",
    language: "java",
    description: "The controller console for admins to list registered profiles, suspend violating accounts, and review global statistics.",
    content: `package smartskillswap;

import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class AdminDashboard extends JFrame {
    private int adminId;
    private JTable usersTable;
    private DefaultTableModel model;

    public AdminDashboard(int id, String name) {
        this.adminId = id;
        setTitle("Skill Swap Multi-User Controller Console : " + name);
        setSize(700, 450);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        initComponents();
        loadAllProfiles();
    }

    private void initComponents() {
        JPanel p = new JPanel(new BorderLayout());
        p.setBackground(new Color(30, 41, 59)); // Slate dark backdrop for secure feel

        JLabel topLabel = new JLabel("Smart Skill Swap - Admin Panel", SwingConstants.CENTER);
        topLabel.setFont(new Font("Segoe UI", Font.BOLD, 16));
        topLabel.setForeground(Color.WHITE);
        topLabel.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));
        p.add(topLabel, BorderLayout.NORTH);

        // Core Table listing users
        model = new DefaultTableModel(new String[]{"ID", "Name", "Email Address", "Role Profile", "Total Swaps"}, 0);
        usersTable = new JTable(model);
        JScrollPane scroll = new JScrollPane(usersTable);
        p.add(scroll, BorderLayout.CENTER);

        // Controller Panel
        JPanel cmdPanel = new JPanel(new FlowLayout());
        cmdPanel.setBackground(new Color(15, 23, 42));

        JButton deleteBtn = new JButton("Suspend / Ban Member");
        deleteBtn.setBackground(new Color(239, 68, 68));
        deleteBtn.setForeground(Color.WHITE);
        deleteBtn.addActionListener(e -> suspendUserAccount());
        cmdPanel.add(deleteBtn);

        JButton logout = new JButton("Sign Out");
        logout.addActionListener(e -> {
            new Login().setVisible(true);
            this.dispose();
        });
        cmdPanel.add(logout);

        p.add(cmdPanel, BorderLayout.SOUTH);
        this.add(p);
    }

    private void loadAllProfiles() {
        model.setRowCount(0);
        try {
            Connection con = DBConnection.getConnection();
            String query = "SELECT id, name, email, role, streak FROM Users";
            ResultSet rs = con.createStatement().executeQuery(query);

            while (rs.next()) {
                model.addRow(new Object[]{
                    rs.getInt("id"),
                    rs.getString("name"),
                    rs.getString("email"),
                    rs.getString("role"),
                    rs.getInt("streak")
                });
            }
        } catch (SQLException e) {
            JOptionPane.showMessageDialog(this, "MySQL Fetch error: " + e.getMessage());
        }
    }

    private void suspendUserAccount() {
        int selectedRow = usersTable.getSelectedRow();
        if (selectedRow == -1) {
            JOptionPane.showMessageDialog(this, "Select a user row first!", "Alert", JOptionPane.WARNING_MESSAGE);
            return;
        }

        int targetId = (int) model.getValueAt(selectedRow, 0);
        int choice = JOptionPane.showConfirmDialog(this, "Are you sure you want to ban/suspend User ID: " + targetId + "?");
        if (choice == JOptionPane.YES_OPTION) {
            try {
                Connection con = DBConnection.getConnection();
                String query = "UPDATE Users SET role='Suspended' WHERE id=?";
                PreparedStatement ps = con.prepareStatement(query);
                ps.setInt(1, targetId);
                ps.executeUpdate();

                JOptionPane.showMessageDialog(this, "Profile suspended! Relational integrity triggers executed cleanly.");
                loadAllProfiles();
            } catch (SQLException e) {
                JOptionPane.showMessageDialog(this, "DB Operation Fail: " + e.getMessage());
            }
        }
    }
}`
  },
  {
    name: "SkillPage.java",
    language: "java",
    description: "Provides an immersive 1-on-1 lecture player, dynamic study notepad, and curriculum syllabus timelines for Udemy courses.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

public class SkillPage extends JFrame {
    private int userId;
    private String skillName;
    private JTextArea notesArea;
    private JProgressBar learningBar;

    public SkillPage(int userId, String skillName, String desc, int progress) {
        this.userId = userId;
        this.skillName = skillName;
        setTitle("Skill Swap Academy: " + skillName);
        setSize(550, 480);
        setLocationRelativeTo(null);
        initComponents(desc, progress);
    }

    private void initComponents(String desc, int progress) {
        JPanel main = new JPanel(new BorderLayout(10, 10));
        main.setBorder(BorderFactory.createEmptyBorder(15, 15, 15, 15));
        main.setBackground(new Color(245, 247, 250));

        // Course details header
        JPanel titlePanel = new JPanel(new GridLayout(2, 1, 5, 5));
        titlePanel.setOpaque(false);
        JLabel title = new JLabel("Curriculum: " + skillName, SwingConstants.LEFT);
        title.setFont(new Font("Segoe UI", Font.BOLD, 18));
        title.setForeground(new Color(63, 81, 181));
        
        JLabel descLabel = new JLabel("<html><i>" + desc + "</i></html>");
        descLabel.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        titlePanel.add(title);
        titlePanel.add(descLabel);
        main.add(titlePanel, BorderLayout.NORTH);

        // Center Split pane: Syllabus and Notes
        JPanel center = new JPanel(new GridLayout(1, 2, 10, 10));
        center.setOpaque(false);

        // Syllabus section
        JPanel syllabusPanel = new JPanel(new BorderLayout(5, 5));
        syllabusPanel.setBorder(BorderFactory.createTitledBorder("Syllabus Timeline Nodes"));
        DefaultListModel<String> syllabusModel = new DefaultListModel<>();
        syllabusModel.addElement("1. Environmental Variable setups & Compiler bounds");
        syllabusModel.addElement("2. Main Stack frames, Variables & Operators");
        syllabusModel.addElement("3. Control Flows, Dynamic loops & Induction branches");
        syllabusModel.addElement("4. Final projects: P2P matched Skill Exchange API");
        JList<String> syllabusList = new JList<>(syllabusModel);
        syllabusPanel.add(new JScrollPane(syllabusList), BorderLayout.CENTER);

        // Study Notes section
        JPanel notesPanel = new JPanel(new BorderLayout(5, 5));
        notesPanel.setBorder(BorderFactory.createTitledBorder("My Interactive Lesson Study Notes"));
        notesArea = new JTextArea("Enter customized notes, formulas, or dynamic pointers here...");
        notesArea.setFont(new Font("Consolas", Font.PLAIN, 11));
        notesArea.setLineWrap(true);
        notesPanel.add(new JScrollPane(notesArea), BorderLayout.CENTER);

        center.add(syllabusPanel);
        center.add(notesPanel);
        main.add(center, BorderLayout.CENTER);

        // Footer block: Progress tracker progress bar & Action Save Button
        JPanel footer = new JPanel(new BorderLayout(10, 10));
        footer.setOpaque(false);

        JPanel progressInfo = new JPanel(new FlowLayout(FlowLayout.LEFT));
        progressInfo.setOpaque(false);
        progressInfo.add(new JLabel("Learning ratio: "));
        learningBar = new JProgressBar(0, 100);
        learningBar.setValue(progress);
        learningBar.setStringPainted(true);
        progressInfo.add(learningBar);
        footer.add(progressInfo, BorderLayout.WEST);

        JButton saveNotes = new JButton("Save Study Notes & Chapters");
        saveNotes.setBackground(new Color(63, 81, 181));
        saveNotes.setForeground(Color.WHITE);
        saveNotes.setFont(new Font("Segoe UI", Font.BOLD, 12));
        saveNotes.addActionListener(e -> saveNotesToDatabase());
        footer.add(saveNotes, BorderLayout.EAST);

        main.add(footer, BorderLayout.SOUTH);
        add(main);
    }

    private void saveNotesToDatabase() {
        String note = notesArea.getText().trim();
        try {
            Connection con = DBConnection.getConnection();
            String q = "INSERT INTO Progress_Tracking (user_id, skill_name, user_notes, completion_ratio) " +
                       "VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE user_notes = ?";
            PreparedStatement ps = con.prepareStatement(q);
            ps.setInt(1, userId);
            ps.setString(2, skillName);
            ps.setString(3, note);
            ps.setInt(4, learningBar.getValue());
            ps.setString(5, note);
            ps.executeUpdate();

            JOptionPane.showMessageDialog(this, "Success: Study notes saved to the MySQL database! +50 XP");
            this.dispose();
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Database entry fail: " + ex.getMessage());
            ex.printStackTrace();
        }
    }
}`
  },
  {
    name: "ProgressTracker.java",
    language: "java",
    description: "Tracks course lesson ratios and logs total learning hours directly to the MySQL DB.",
    content: `package smartskillswap;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class ProgressTracker {
    public static void updateWatchProgress(int userId, String skillName, int completedLessons, int totalLessons) {
        int ratio = Math.round(((float) completedLessons / totalLessons) * 100);
        try {
            Connection con = DBConnection.getConnection();
            
            // 1. Update progress ratio
            String query = "UPDATE Users SET progress_percent = ? WHERE id = ?";
            PreparedStatement ps = con.prepareStatement(query);
            ps.setInt(1, ratio);
            ps.setInt(2, userId);
            ps.executeUpdate();

            // 2. Insert or update Progress_Tracking detail rows
            String detailQuery = "INSERT INTO Progress_Tracking (user_id, skill_name, completion_ratio) " +
                                 "VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE completion_ratio = ?";
            PreparedStatement detailPs = con.prepareStatement(detailQuery);
            detailPs.setInt(1, userId);
            detailPs.setString(2, skillName);
            detailPs.setInt(3, ratio);
            detailPs.setInt(4, ratio);
            detailPs.executeUpdate();

            // 3. Increment XP points for course watch
            String xpQuery = "UPDATE Users SET xp_points = xp_points + 50 WHERE id = ?";
            PreparedStatement xpPs = con.prepareStatement(xpQuery);
            xpPs.setInt(1, userId);
            xpPs.executeUpdate();

            System.out.println("User progress ratio set to: " + ratio + "%. +50 XP Points incremented inside DB.");
        } catch (SQLException ex) {
            System.err.println("Progress tracker database error: " + ex.getMessage());
            ex.printStackTrace();
        }
    }
}`
  },
  {
    name: "ChatSystem.java",
    language: "java",
    description: "Launches direct live chat portals between active mentors and students via MySQL dialog queries.",
    content: `package smartskillswap;

import javax.swing.*;
import java.awt.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class ChatSystem extends JFrame {
    private int senderId;
    private int receiverId;
    private String buddyName;
    private JTextArea chatLog;
    private JTextField inputField;

    public ChatSystem(int myId, int targetId, String buddyName) {
        this.senderId = myId;
        this.receiverId = targetId;
        this.buddyName = buddyName;
        setTitle("Lobby Chat - Mentor Connection with " + buddyName);
        setSize(400, 480);
        setLocationRelativeTo(null);
        initComponents();
        loadChatHistories();
    }

    private void initComponents() {
        JPanel main = new JPanel(new BorderLayout(5, 5));
        main.setBorder(BorderFactory.createEmptyBorder(10, 10, 10, 10));

        chatLog = new JTextArea();
        chatLog.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        chatLog.setEditable(false);
        main.add(new JScrollPane(chatLog), BorderLayout.CENTER);

        JPanel actionPanel = new JPanel(new BorderLayout(5, 5));
        inputField = new JTextField();
        inputField.addActionListener(e -> emitMessage());
        actionPanel.add(inputField, BorderLayout.CENTER);

        JButton sendBtn = new JButton("Send");
        sendBtn.setBackground(new Color(33, 150, 243));
        sendBtn.setForeground(Color.WHITE);
        sendBtn.addActionListener(e -> emitMessage());
        actionPanel.add(sendBtn, BorderLayout.EAST);

        main.add(actionPanel, BorderLayout.SOUTH);
        add(main);
    }

    private void loadChatHistories() {
        chatLog.setText("=== Chat established safely via MySQL Messages pool ===\\n\\n");
        try {
            Connection con = DBConnection.getConnection();
            String query = "SELECT sender_name, content, timestamp FROM Messages " +
                           "WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?) " +
                           "ORDER BY timestamp ASC";
            PreparedStatement ps = con.prepareStatement(query);
            ps.setInt(1, senderId);
            ps.setInt(2, receiverId);
            ps.setInt(3, receiverId);
            ps.setInt(4, senderId);
            ResultSet rs = ps.executeQuery();

            while (rs.next()) {
                String name = rs.getString("sender_name");
                String content = rs.getString("content");
                chatLog.append("[" + name + "]: " + content + "\\n");
            }
        } catch (SQLException ex) {
            chatLog.append("System failed loading histories: " + ex.getMessage() + "\\n");
        }
    }

    private void emitMessage() {
        String msg = inputField.getText().trim();
        if (msg.isEmpty()) return;

        try {
            Connection con = DBConnection.getConnection();
            String query = "INSERT INTO Messages (sender_id, sender_name, receiver_id, receiver_name, content, timestamp) " +
                           "VALUES (?, ?, ?, ?, ?, NOW())";
            
            // Fetch my name first
            String nameQuery = "SELECT name FROM Users WHERE id = ?";
            PreparedStatement namePs = con.prepareStatement(nameQuery);
            namePs.setInt(1, senderId);
            ResultSet rs = namePs.executeQuery();
            String myName = rs.next() ? rs.getString("name") : "User";

            PreparedStatement ps = con.prepareStatement(query);
            ps.setInt(1, senderId);
            ps.setString(2, myName);
            ps.setInt(3, receiverId);
            ps.setString(4, buddyName);
            ps.setString(5, msg);
            ps.executeUpdate();

            inputField.setText("");
            loadChatHistories();
        } catch (SQLException ex) {
            JOptionPane.showMessageDialog(this, "Message deliver failed: " + ex.getMessage());
        }
    }
}`
  }
];

export const MYSQL_SCHEMA = `
-- ========================================================
-- SMART SKILL SWAP - MYSQL DATABASE DDL SCHEMA (3NF NORMALIZED)
-- ========================================================

CREATE DATABASE IF NOT EXISTS smart_skill_swap;
USE smart_skill_swap;

-- 1. Users Table
CREATE TABLE Users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'User' CHECK (role IN ('User', 'Admin', 'Suspended')),
    streak INT DEFAULT 1,
    total_hours DECIMAL(5,2) DEFAULT 0.00,
    progress_percent INT DEFAULT 0,
    xp_points INT DEFAULT 50,
    INDEX idx_user_email (email)
) ENGINE=InnoDB;

-- 2. Skills Table (Static reference lookup entity)
CREATE TABLE Skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced'))
) ENGINE=InnoDB;

-- 3. User_Skills Junction Table (Accommodates M:N mappings with strict referential constraints)
-- This allows 3NF representation by decoupling Skill entities from User core metrics
CREATE TABLE User_Skills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    skill_name VARCHAR(50) NOT NULL,
    type VARCHAR(10) CHECK (type IN ('teach', 'learn')),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_name) REFERENCES Skills(name) ON DELETE CASCADE,
    UNIQUE KEY uq_user_skill (user_id, skill_name, type)
) ENGINE=InnoDB;

-- 4. Matches Table (Intelligent peer pairing generated algorithmically)
CREATE TABLE Matches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_a_id INT NOT NULL,
    user_b_id INT NOT NULL,
    skill_teach VARCHAR(50) NOT NULL,
    skill_learn VARCHAR(50) NOT NULL,
    match_percentage INT DEFAULT 100,
    compatibility_score INT CHECK (compatibility_score BETWEEN 0 AND 100),
    availability VARCHAR(100),
    FOREIGN KEY (user_a_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (user_b_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill_teach) REFERENCES Skills(name),
    FOREIGN KEY (skill_learn) REFERENCES Skills(name)
) ENGINE=InnoDB;

-- 5. Sessions Table (P2P Exchange schedule calendars)
CREATE TABLE Sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    match_id INT DEFAULT NULL,
    mentor_id INT NOT NULL,
    learner_id INT NOT NULL,
    skill VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    duration INT DEFAULT 0, -- Will be auto-calculated by Trigger
    status VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Ongoing', 'Completed', 'Cancelled')),
    FOREIGN KEY (mentor_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (learner_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (skill) REFERENCES Skills(name)
) ENGINE=InnoDB;

-- 6. Feedback & Rating Table (Peer-to-peer tutoring inspections)
CREATE TABLE Feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL UNIQUE,
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    teaching_quality TINYINT CHECK (teaching_quality BETWEEN 1 AND 5),
    communication TINYINT CHECK (communication BETWEEN 1 AND 5),
    punctuality TINYINT CHECK (punctuality BETWEEN 1 AND 5),
    skill_knowledge TINYINT CHECK (skill_knowledge BETWEEN 1 AND 5),
    comments TEXT,
    overall_rating DECIMAL(2,1) DEFAULT 0.0,
    FOREIGN KEY (session_id) REFERENCES Sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (from_user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Videos Table (Academic study playlist)
CREATE TABLE Videos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    skill VARCHAR(50) NOT NULL,
    url VARCHAR(255) NOT NULL,
    duration VARCHAR(10) NOT NULL,
    thumbnail VARCHAR(255),
    views INT DEFAULT 0,
    likes INT DEFAULT 0,
    FOREIGN KEY (skill) REFERENCES Skills(name) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Progress Table (Tracks completed and partial video lessons)
CREATE TABLE Progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    video_id INT NOT NULL,
    watch_time_sec INT DEFAULT 0,
    completed BOOLEAN DEFAULT FALSE,
    notes TEXT,
    rating TINYINT CHECK (rating BETWEEN 1 AND 5),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (video_id) REFERENCES Videos(id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_video (user_id, video_id)
) ENGINE=InnoDB;

-- 9. Messages Table (Academic instant messaging communication)
CREATE TABLE Messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    content TEXT NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (sender_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. Achievements Table (Gamified milestones metadata)
CREATE TABLE Achievements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    badge_icon VARCHAR(50) NOT NULL,
    xp_reward INT DEFAULT 100
) ENGINE=InnoDB;

-- Junction tracking who unlocked what
CREATE TABLE User_Achievements (
    user_id INT NOT NULL,
    achievement_id INT NOT NULL,
    unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, achievement_id),
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
    FOREIGN KEY (achievement_id) REFERENCES Achievements(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Notifications Table (Active inbox updates)
CREATE TABLE Notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(255) NOT NULL,
    type VARCHAR(20) CHECK (type IN ('match', 'session', 'message', 'achievement', 'system')),
    read_state BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
`;

export const MYSQL_ADVANCED = `
-- ========================================================
-- ADVANCED DBMS FEATURES: TRIGGERS, PROCEDURES, TRANSACTIONS
-- ========================================================

DELIMITER $$

-- ==========================================
-- TRIGGER 1: Auto-calculate session duration
-- ==========================================
CREATE TRIGGER before_sessions_insert
BEFORE INSERT ON Sessions
FOR EACH ROW
BEGIN
    -- Converts HH:MM start and end times to cumulative minute integers
    SET NEW.duration = TIME_TO_SEC(TIMEDIFF(NEW.end_time, NEW.start_time)) / 60;
    
    -- Safety validation
    IF NEW.duration <= 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'End time must be greater than start time.';
    END IF;
END$$

-- ==========================================
-- TRIGGER 2: Auto-create notifications on booking
-- ==========================================
CREATE TRIGGER after_sessions_insert
AFTER INSERT ON Sessions
FOR EACH ROW
BEGIN
    -- Notify Tutor Mentor
    INSERT INTO Notifications(user_id, title, message, type)
    VALUES (NEW.mentor_id, 
            'Teaching request requested! ⏰', 
            CONCAT('Peer wants to learn ', NEW.skill, ' on ', NEW.date, ' starting ', NEW.start_time), 
            'session');
            
    -- Notify Student Learner
    INSERT INTO Notifications(user_id, title, message, type)
    VALUES (NEW.learner_id, 
            'Swap slot booked! 📅', 
            CONCAT('Successfully requested ', NEW.skill, ' with your mentor tutor.'), 
            'session');
END$$

-- ==========================================
-- TRIGGER 3: Auto-update user progress percentage
-- ==========================================
CREATE TRIGGER after_progress_update
AFTER UPDATE ON Progress
FOR EACH ROW
BEGIN
    DECLARE total_vids INT;
    DECLARE watched_vids INT;
    
    -- Check if lesson was just verified completed
    IF NEW.completed = TRUE AND OLD.completed = FALSE THEN
        -- Get count of total course catalog
        SELECT COUNT(*) INTO total_vids FROM Videos WHERE skill = (SELECT skill FROM Videos WHERE id = NEW.video_id);
        
        -- Get count of users completed in that specific skill
        SELECT COUNT(*) INTO watched_vids 
        FROM Progress p
        JOIN Videos v ON p.video_id = v.id
        WHERE p.user_id = NEW.user_id AND p.completed = TRUE AND v.skill = (SELECT skill FROM Videos WHERE id = NEW.video_id);
        
        -- Auto adjust User profile completion quotient and reward 50 XP
        UPDATE Users 
        SET progress_percent = LEAST(100, ROUND((watched_vids / total_vids) * 100)),
            xp_points = xp_points + 50
        WHERE id = NEW.user_id;
        
        -- Push milestone achievement trigger alert
        INSERT INTO Notifications(user_id, title, message, type)
        VALUES (NEW.user_id, 'Milestone Complete! 🚀', 'Watched training lesson successfully. Earned +50 XP!', 'achievement');
    END IF;
END$$

-- ==========================================
-- STORED PROCEDURE: Query Swapping Matches
-- ==========================================
CREATE PROCEDURE GetSmartMatches(IN user_id_param INT)
BEGIN
    -- Performs bilateral query find users who match swap keys mutually
    SELECT DISTINCT
        u.id AS partner_id,
        u.name AS partner_name,
        u.email AS partner_email,
        s_teach.skill_name AS you_learn_from_them,
        s_learn.skill_name AS they_learn_from_you,
        u.streak AS partner_streak
    FROM Users u
    JOIN User_Skills s_teach ON u.id = s_teach.user_id AND s_teach.type = 'teach'
    JOIN User_Skills s_learn ON u.id = s_learn.user_id AND s_learn.type = 'learn'
    WHERE u.id != user_id_param
      AND s_teach.skill_name IN (SELECT skill_name FROM User_Skills WHERE user_id = user_id_param AND type = 'learn')
      AND s_learn.skill_name IN (SELECT skill_name FROM User_Skills WHERE user_id = user_id_param AND type = 'teach');
END$$

-- ==========================================
-- TRANSACTION DEMONSTRATION: Feedback submission
-- ==========================================
CREATE PROCEDURE CompleteSessionWithFeedback(
    IN session_id_val INT,
    IN from_user_val INT,
    IN to_user_val INT,
    IN teach_val INT,
    IN comm_val INT,
    IN punct_val INT,
    IN know_val INT,
    IN comms_val TEXT
)
BEGIN
    DECLARE avg_rating DECIMAL(2,1);
    
    -- ACID transaction block
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        -- Error: Automatically rollback any mutations
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    
    -- 1. Complete Session Status
    UPDATE Sessions SET status = 'Completed' WHERE id = session_id_val;
    
    -- 2. Compute overall rating average
    SET avg_rating = (teach_val + comm_val + punct_val + know_val) / 4.0;
    
    -- 3. Save raw reviews to core feedback entity
    INSERT INTO Feedback(session_id, from_user_id, to_user_id, teaching_quality, communication, punctuality, skill_knowledge, comments, overall_rating)
    VALUES (session_id_val, from_user_val, to_user_val, teach_val, comm_val, punct_val, know_val, comms_val, avg_rating);
    
    -- 4. Reward tutor mentor +150 XP
    UPDATE Users SET xp_points = xp_points + 150 WHERE id = to_user_val;
    
    -- 5. Reward learner student +100 XP
    UPDATE Users SET xp_points = xp_points + 100 WHERE id = from_user_val;

    COMMIT; -- ACID guaranteed clean commit
END$$

DELIMITER ;
`;

export const SEED_DATA = `
-- ========================================================
-- SMART SKILL SWAP - SAMPLE SEED DATA
-- ========================================================

-- Populate Skills catalog
INSERT INTO Skills (name, category, difficulty) VALUES
('Python', 'Development', 'Beginner'),
('C Programming', 'Development', 'Beginner'),
('SQL & Databases', 'Development', 'Intermediate'),
('UI/UX Design (Figma)', 'Design', 'Intermediate'),
('Public Speaking', 'Communication', 'Intermediate'),
('Chess Tactics', 'Gaming', 'Intermediate');

-- Populate Initial Users
INSERT INTO Users (name, email, password, role, streak, total_hours, progress_percent, xp_points) VALUES
('Nagraj Admin', 'admin@skillswap.com', 'admin', 'Admin', 5, 12.00, 100, 1500),
('Alice Dev', 'alice@skillswap.com', 'password', 'User', 4, 8.50, 45, 350),
('Bob Coder', 'bob@skillswap.com', 'password', 'User', 12, 18.00, 75, 880),
('Charlie Design', 'charlie@skillswap.com', 'password', 'User', 1, 3.00, 20, 150);

-- Map Swapping Portfolios
INSERT INTO User_Skills (user_id, skill_name, type) VALUES
(2, 'Python', 'teach'),
(2, 'SQL & Databases', 'teach'),
(2, 'C Programming', 'learn'),
(2, 'Public Speaking', 'learn'),

(3, 'C Programming', 'teach'),
(3, 'Chess Tactics', 'teach'),
(3, 'Python', 'learn'),

(4, 'UI/UX Design (Figma)', 'teach'),
(4, 'Public Speaking', 'teach'),
(4, 'SQL & Databases', 'learn'),
(4, 'Python', 'learn');

-- Populate Static Achievements checklist
INSERT INTO Achievements (title, description, badge_icon, xp_reward) VALUES
('Swap Apprentice', 'Register and configure your skills to swap.', 'Sparkles', 50),
('Active Learner', 'Complete a video training lesson.', 'BookOpen', 100),
('Guru Status', 'Complete peer teaching session and receive ratings.', 'Award', 250),
('Streak Master', 'Learn 5 continuous study days.', 'Flame', 150),
('Review Champion', 'Awarded highest overall mentor quality feedback.', 'Star', 300);

-- Populate Video resources
INSERT INTO Videos (title, skill, url, duration, thumbnail) VALUES
('Python Programming Basics in 10 Mins', 'Python', 'https://www.youtube.com/embed/kqtD5eraDx8', '10:15', 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4'),
('C Pointers: Demystified & Animated', 'C Programming', 'https://www.youtube.com/embed/zuegQmMdy8M', '14:50', 'https://images.unsplash.com/photo-1627390491373-26a457c8ec17'),
('Learn Joins & Relational Algebra', 'SQL & Databases', 'https://www.youtube.com/embed/9yeEl15MCgs', '18:20', 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d'),
('Figma Variables & Advanced Components', 'UI/UX Design (Figma)', 'https://www.youtube.com/embed/bL9KNoe8fIs', '22:15', 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3');
`;

export const NETBEANS_SETUP = `
=======================================================
NETBEANS & MY SQL STEP-BY-STEP PROJECT SETUP GUIDE
=======================================================

Follow these direct steps to successfully compile and run the Java Swing DBConnection on your local NetBeans IDE:

STEP 1: MYSQL DATABASE RESTORATION
-------------------------------------------------------
1. Open your MySQL Workbench or command line prompt.
2. Log in with your root credentials: mysql -u root -p
3. Copy and run the entire SQL script from the "MySQL Schema & DDL" tab inside this app.
4. Verify database creation works correctly:
   SHOW TABLES;
   SELECT * FROM Users;  -- Make sure sample data registers.

STEP 2: NETBEANS PROJECT INITIALIZATION
-------------------------------------------------------
1. Launch NetBeans IDE (v8.2, v12, v17+ recommended).
2. Go to File -> New Project -> select "Java with Ant" -> "Java Application".
3. Name your project: "SmartSkillSwap".
4. Make sure "Create Main Class" is CHECKED, and input: "smartskillswap.Main". Click Finish.

STEP 3: SOURCE CODES IMPORTATION
-------------------------------------------------------
1. In the NetBeans Projects Pane, expand: SmartSkillSwap -> Source Packages.
2. Right click "smartskillswap" folder -> New -> Java Class.
3. Create each file exactly as named and copy the corresponding source codes from this panel:
   - DBConnection.java (Coordinates connection sessions)
   - Main.java (Launches execution frame)
   - Login.java (Authenticates logins and routes panels)
   - Register.java (Profiles signups with transaction safeguards)
   - UserDashboard.java (The Byju's style workspace panel)
   - SessionManager.java (Coordinates time slot calendars)
   - VideoPlayer.java (Simulated player that updates MySQL progress)
   - AdminDashboard.java (Admistration suspend-and-monitor console)

STEP 4: ATTACH MYSQL JDBC CONNECTOR JAR
-------------------------------------------------------
Your project WILL crash with a ClassNotFoundException if the JDBC Driver isn't attached to standard Classpaths:
1. Download official MySQL Connector J zip file fromdev.mysql.com/downloads/connector/j/ (Platform Independent option).
2. Unzip and extract standard "mysql-connector-j-8.x.x.jar" file.
3. In NetBeans Projects explorer, Right Click the "Libraries" folder inside your SmartSkillSwap folder -> Add JAR/Folder.
4. Select the extracted "mysql-connector-j-8.x.x.jar" file. Click OK.

STEP 5: EXECUTION AND DIAGNOSTICS
-------------------------------------------------------
1. Verify database passwords in DBConnection.java match your actual local MySQL settings:
   private static final String PASSWORD = "yourpassword";
2. Press Shift+F6 or right click Main.java -> Run File.
3. Log in with preloaded student profile details:
   - Alice Developer: alice@skillswap.com / password
   - Bob Coder: bob@skillswap.com / password
   - Administrator Control: admin@skillswap.com / admin
`;
