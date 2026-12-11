Feature: Quiz flow
  As a quiz taker
  I want to answer questions and see my score
  So that I can check my knowledge

  Scenario: Complete a quiz and replay
    Given a quiz with two questions is available
    When I answer each question correctly and finish the quiz
    Then I see a score of 2 out of 2
    And I can restart with the score reset to 0

  Scenario: Handle an empty question set
    Given an empty quiz is available
    When I open the quiz
    Then I see that no questions are available
    And I do not see an invalid numeric score

  Scenario: Handle a single question with duplicate choices and long text
    Given a quiz has one question with repeated choices and very long text
    When I choose the correct repeated choice
    Then I see a score of 1 out of 1
    And the long question and choice are displayed as text

  Scenario: Show a clear error when the quiz file is missing
    Given the quiz question file cannot be found
    When I open the quiz
    Then I see an alert that the question file could not be loaded

  Scenario: Show a clear error when the quiz file contains malformed JSON
    Given the quiz question file contains malformed JSON
    When I open the quiz
    Then I see an alert that the JSON is malformed

  Scenario: Reject invalid question data
    Given a question has an answer index outside its available choices
    When I open the quiz
    Then I see an alert identifying the invalid answer index
