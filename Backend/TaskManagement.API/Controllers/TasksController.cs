using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs;
using TaskManagement.Application.Interfaces;
using FluentValidation;

namespace TaskManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    private readonly IValidator<CreateTaskDto> _createValidator;
    private readonly IValidator<UpdateTaskDto> _updateValidator;

    public TasksController(
        ITaskService taskService,
        IValidator<CreateTaskDto> createValidator,
        IValidator<UpdateTaskDto> updateValidator)
    {
        _taskService = taskService;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskItemDto>>> GetAll(CancellationToken cancellationToken)
    {
        var tasks = await _taskService.GetAllTasksAsync(cancellationToken);
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<TaskItemDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var task = await _taskService.GetTaskByIdAsync(id, cancellationToken);
        
        if (task == null)
        {
            return NotFound(new { message = $"Task with ID {id} not found" });
        }

        return Ok(task);
    }

    [HttpGet("category/{categoryId}")]
    public async Task<ActionResult<IEnumerable<TaskItemDto>>> GetByCategory(Guid categoryId, CancellationToken cancellationToken)
    {
        var tasks = await _taskService.GetTasksByCategoryAsync(categoryId, cancellationToken);
        return Ok(tasks);
    }

    [HttpGet("overdue")]
    public async Task<ActionResult<IEnumerable<TaskItemDto>>> GetOverdue(CancellationToken cancellationToken)
    {
        var tasks = await _taskService.GetOverdueTasksAsync(cancellationToken);
        return Ok(tasks);
    }

    [HttpPost]
    public async Task<ActionResult<TaskItemDto>> Create([FromBody] CreateTaskDto createTaskDto, CancellationToken cancellationToken)
    {
        var validationResult = await _createValidator.ValidateAsync(createTaskDto, cancellationToken);
        
        if (!validationResult.IsValid)
        {
            return BadRequest(new { errors = validationResult.Errors.Select(e => e.ErrorMessage) });
        }

        var createdTask = await _taskService.CreateTaskAsync(createTaskDto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = createdTask.Id }, createdTask);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<TaskItemDto>> Update(Guid id, [FromBody] UpdateTaskDto updateTaskDto, CancellationToken cancellationToken)
    {
        if (id != updateTaskDto.Id)
        {
            return BadRequest(new { message = "ID mismatch between route and body" });
        }

        var validationResult = await _updateValidator.ValidateAsync(updateTaskDto, cancellationToken);
        
        if (!validationResult.IsValid)
        {
            return BadRequest(new { errors = validationResult.Errors.Select(e => e.ErrorMessage) });
        }

        var updatedTask = await _taskService.UpdateTaskAsync(updateTaskDto, cancellationToken);
        return Ok(updatedTask);
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await _taskService.DeleteTaskAsync(id, cancellationToken);
        return NoContent();
    }
}
