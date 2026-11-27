# Build stage: package the Spring Boot JAR using Java 17 and Maven
FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Run stage: lightweight Java 17 runtime
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/rahatmap.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
