CREATE TABLE studentss (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    age INT
);

INSERT INTO students (name, age)
VALUES ('Muneeb', 21);

SELECT * FROM students;
