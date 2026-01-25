using AutoMapper;
using TaskManagement.Application.DTOs;
using TaskManagement.Application.Interfaces;
using TaskManagement.Domain.Entities;
using TaskManagement.Domain.Interfaces;

namespace TaskManagement.Application.Services;

public class TaskService : ITaskService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public TaskService(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    public async Task<IEnumerable<TaskItemDto>> GetAllTasksAsync(CancellationToken cancellationToken = default)
    {
        var tasks = await _unitOfWork.Tasks.GetAllAsync(cancellationToken);
        return _mapper.Map<IEnumerable<TaskItemDto>>(tasks);
    }

    public async Task<TaskItemDto?> GetTaskByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var task = await _unitOfWork.Tasks.GetByIdAsync(id, cancellationToken);
        return task == null ? null : _mapper.Map<TaskItemDto>(task);
    }

    public async Task<IEnumerable<TaskItemDto>> GetTasksByCategoryAsync(Guid categoryId, CancellationToken cancellationToken = default)
    {
        var tasks = await _unitOfWork.Tasks.GetTasksByCategoryAsync(categoryId, cancellationToken);
        return _mapper.Map<IEnumerable<TaskItemDto>>(tasks);
    }

    public async Task<IEnumerable<TaskItemDto>> GetOverdueTasksAsync(CancellationToken cancellationToken = default)
    {
        var tasks = await _unitOfWork.Tasks.GetOverdueTasksAsync(cancellationToken);
        return _mapper.Map<IEnumerable<TaskItemDto>>(tasks);
    }

    public async Task<TaskItemDto> CreateTaskAsync(CreateTaskDto createTaskDto, CancellationToken cancellationToken = default)
    {
        var categoryExists = await _unitOfWork.Categories.ExistsAsync(createTaskDto.CategoryId, cancellationToken);
        if (!categoryExists)
        {
            throw new InvalidOperationException($"Category with ID {createTaskDto.CategoryId} does not exist");
        }

        var task = _mapper.Map<TaskItem>(createTaskDto);
        task.CreatedAt = DateTime.UtcNow;

        var createdTask = await _unitOfWork.Tasks.AddAsync(task, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return _mapper.Map<TaskItemDto>(createdTask);
    }

    public async Task<TaskItemDto> UpdateTaskAsync(UpdateTaskDto updateTaskDto, CancellationToken cancellationToken = default)
    {
        var existingTask = await _unitOfWork.Tasks.GetByIdAsync(updateTaskDto.Id, cancellationToken);
        if (existingTask == null)
        {
            throw new InvalidOperationException($"Task with ID {updateTaskDto.Id} not found");
        }

        var categoryExists = await _unitOfWork.Categories.ExistsAsync(updateTaskDto.CategoryId, cancellationToken);
        if (!categoryExists)
        {
            throw new InvalidOperationException($"Category with ID {updateTaskDto.CategoryId} does not exist");
        }

        _mapper.Map(updateTaskDto, existingTask);
        existingTask.UpdatedAt = DateTime.UtcNow;

        await _unitOfWork.Tasks.UpdateAsync(existingTask, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return _mapper.Map<TaskItemDto>(existingTask);
    }

    public async Task DeleteTaskAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var task = await _unitOfWork.Tasks.GetByIdAsync(id, cancellationToken);
        if (task == null)
        {
            throw new InvalidOperationException($"Task with ID {id} not found");
        }

        await _unitOfWork.Tasks.DeleteAsync(task, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
