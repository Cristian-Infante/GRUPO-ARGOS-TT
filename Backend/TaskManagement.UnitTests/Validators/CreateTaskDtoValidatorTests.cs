using FluentValidation.TestHelper;
using TaskManagement.Application.DTOs;
using TaskManagement.Application.Validators;
using DomainTaskStatus = TaskManagement.Domain.Enums.TaskStatus;
using Xunit;

namespace TaskManagement.UnitTests.Validators;

public class CreateTaskDtoValidatorTests
{
    private readonly CreateTaskDtoValidator _validator;

    public CreateTaskDtoValidatorTests()
    {
        _validator = new CreateTaskDtoValidator();
    }

    [Fact]
    public void Should_Have_Error_When_DueDate_Is_In_The_Past()
    {
        var model = new CreateTaskDto
        {
            Title = "Test Task",
            CategoryId = Guid.NewGuid(),
            Status = DomainTaskStatus.Pending,
            DueDate = DateTime.Now.AddDays(-1)
        };

        var result = _validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.DueDate)
              .WithErrorMessage("Due date cannot be in the past");
    }

    [Fact]
    public void Should_Not_Have_Error_When_DueDate_Is_In_The_Future()
    {
        var model = new CreateTaskDto
        {
            Title = "Test Task",
            CategoryId = Guid.NewGuid(),
            Status = DomainTaskStatus.Pending,
            DueDate = DateTime.Now.AddDays(1)
        };

        var result = _validator.TestValidate(model);
        result.ShouldNotHaveValidationErrorFor(x => x.DueDate);
    }

    [Fact]
    public void Should_Have_Error_When_Title_Is_Empty()
    {
        var model = new CreateTaskDto
        {
            Title = "",
            CategoryId = Guid.NewGuid(),
            Status = DomainTaskStatus.Pending,
            DueDate = DateTime.Now.AddDays(1)
        };

        var result = _validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.Title)
              .WithErrorMessage("Title is required");
    }

    [Fact]
    public void Should_Have_Error_When_Title_Exceeds_200_Characters()
    {
        var model = new CreateTaskDto
        {
            Title = new string('a', 201),
            CategoryId = Guid.NewGuid(),
            Status = DomainTaskStatus.Pending,
            DueDate = DateTime.Now.AddDays(1)
        };

        var result = _validator.TestValidate(model);
        result.ShouldHaveValidationErrorFor(x => x.Title)
              .WithErrorMessage("Title cannot exceed 200 characters");
    }

    [Fact]
    public void Should_Not_Have_Error_When_Description_Is_Valid()
    {
        var model = new CreateTaskDto
        {
            Title = "Valid Task",
            Description = "Valid Description",
            CategoryId = Guid.NewGuid(),
            Status = DomainTaskStatus.Pending,
            DueDate = DateTime.Now.AddDays(1)
        };

        var result = _validator.TestValidate(model);
        result.ShouldNotHaveValidationErrorFor(x => x.Description);
    }
}
